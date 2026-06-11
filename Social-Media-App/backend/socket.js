import User from './models/User.js';
import Game from './models/Game.js';
import Message from './models/Message.js';
import Notification from './models/Notification.js';

// Tracks socket connections: userId -> socketId
const onlineUsers = new Map();

// Game Matchmaking Queues: gameType -> array of { userId, socketId }
const queues = {
  chess: [],
  tictactoe: [],
};

export default function initSocket(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Register User
    socket.on('register', async (userId) => {
      if (!userId) return;
      socket.userId = userId;
      onlineUsers.set(userId, socket.id);
      
      // Join self room for direct messaging/notifications
      socket.join(`user_${userId}`);
      console.log(`User ${userId} registered to socket ${socket.id}`);

      try {
        await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
        // Broadcast user status to all users
        io.emit('userStatus', { userId, isOnline: true });
      } catch (err) {
        console.error('Error updating user online status:', err);
      }
    });

    // Chat Message Events
    socket.on('sendMessage', async (data) => {
      const { messageId, senderId, receiverId, content, mediaUrl, voiceUrl, isGroup, chatRoomId } = data;
      
      const targetRoom = isGroup ? `group_${chatRoomId}` : `user_${receiverId}`;
      
      // Relay message event
      socket.to(targetRoom).emit('receiveMessage', {
        _id: messageId || new Date().getTime().toString(),
        sender: senderId,
        receiver: receiverId,
        content,
        mediaUrl,
        voiceUrl,
        isGroup,
        chatRoomId,
        createdAt: new Date(),
      });
    });

    // Typing Indicators
    socket.on('typing', (data) => {
      const { senderId, receiverId, isTyping, isGroup, chatRoomId } = data;
      const targetRoom = isGroup ? `group_${chatRoomId}` : `user_${receiverId}`;
      socket.to(targetRoom).emit('typingStatus', { senderId, isTyping, chatRoomId });
    });

    // Read Receipts
    socket.on('markRead', async (data) => {
      const { messageIds, senderId, receiverId } = data;
      if (receiverId) {
        socket.to(`user_${receiverId}`).emit('messagesRead', { messageIds, readerId: senderId });
      }
    });

    // Matchmaking Queue Join
    socket.on('joinQueue', async ({ gameType, userId }) => {
      if (!queues[gameType]) return;
      
      // Remove user if they are already in the queue to prevent duplicate matching
      queues[gameType] = queues[gameType].filter(item => item.userId !== userId);
      
      // Add to queue
      queues[gameType].push({ userId, socketId: socket.id });
      console.log(`User ${userId} joined ${gameType} queue. Current size: ${queues[gameType].length}`);

      // If we have 2 players in the queue, match them!
      if (queues[gameType].length >= 2) {
        const player1 = queues[gameType].shift();
        const player2 = queues[gameType].shift();

        try {
          // Create new active game in database
          const newGame = await Game.create({
            name: gameType,
            player1: player1.userId,
            player2: player2.userId,
            status: 'active',
            startedAt: new Date(),
            gameState: gameType === 'chess' 
              ? { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', turn: 'w' }
              : { board: Array(9).fill(null), turn: 'X' }
          });

          // Join socket rooms for game state updates
          const roomName = `game_${newGame._id}`;
          
          const s1 = io.sockets.sockets.get(player1.socketId);
          const s2 = io.sockets.sockets.get(player2.socketId);
          
          if (s1) s1.join(roomName);
          if (s2) s2.join(roomName);

          // Get players details
          const u1 = await User.findById(player1.userId).select('username avatar');
          const u2 = await User.findById(player2.userId).select('username avatar');

          // Send game start event to both players
          io.to(roomName).emit('gameStart', {
            gameId: newGame._id,
            gameType,
            gameState: newGame.gameState,
            player1: { _id: u1._id, username: u1.username, avatar: u1.avatar, symbol: gameType === 'chess' ? 'white' : 'X' },
            player2: { _id: u2._id, username: u2.username, avatar: u2.avatar, symbol: gameType === 'chess' ? 'black' : 'O' },
          });

          console.log(`Matched players for game ${newGame._id} (${gameType})`);
        } catch (err) {
          console.error('Error starting game match:', err);
        }
      }
    });

    // Leave Matchmaking Queue
    socket.on('leaveQueue', ({ gameType, userId }) => {
      if (!queues[gameType]) return;
      queues[gameType] = queues[gameType].filter(item => item.userId !== userId);
      console.log(`User ${userId} left ${gameType} queue.`);
    });

    // Game Action: Join Room
    socket.on('joinGameRoom', ({ gameId }) => {
      socket.join(`game_${gameId}`);
    });

    // Game Action: Make Move
    socket.on('makeMove', async (data) => {
      const { gameId, move, gameState, score1, score2, winnerId, isDraw } = data;
      const roomName = `game_${gameId}`;

      try {
        const game = await Game.findById(gameId);
        if (!game) return;

        // Add move to history
        game.moves.push({
          player: socket.userId,
          move: typeof move === 'object' ? JSON.stringify(move) : move,
          timestamp: new Date()
        });

        // Update score
        if (score1 !== undefined) game.player1Score = score1;
        if (score2 !== undefined) game.player2Score = score2;

        // Update state
        game.gameState = gameState;

        // If game is finished
        if (winnerId || isDraw) {
          game.status = 'completed';
          game.completedAt = new Date();
          
          if (winnerId) {
            game.winner = winnerId;
            game.loser = winnerId.toString() === game.player1.toString() ? game.player2 : game.player1;
            game.xpReward = 150; // Winner XP
            
            // Add winner XP
            const winner = await User.findById(winnerId);
            if (winner) {
              winner.gamification.xpPoints += 150;
              winner.gamification.totalGamesPlayed += 1;
              winner.gamification.gamesWon += 1;
              
              // Level up calculations: level = Math.floor(Math.sqrt(xpPoints / 100)) + 1
              const nextLevel = Math.floor(Math.sqrt(winner.gamification.xpPoints / 100)) + 1;
              if (nextLevel > winner.gamification.level) {
                winner.gamification.level = nextLevel;
                // Emit system level up event to receiver
                io.to(`user_${winnerId}`).emit('notification', {
                  type: 'achievement',
                  message: `🎉 LEVEL UP! You reached Level ${nextLevel}!`,
                });
              }
              await winner.save();
            }

            // Update loser stats
            const loserId = game.loser;
            const loser = await User.findById(loserId);
            if (loser) {
              loser.gamification.xpPoints += 30; // Consolation XP
              loser.gamification.totalGamesPlayed += 1;
              await loser.save();
            }
          } else if (isDraw) {
            game.xpReward = 50; // Draw XP
            // Award both draw XP
            for (const pid of [game.player1, game.player2]) {
              const u = await User.findById(pid);
              if (u) {
                u.gamification.xpPoints += 50;
                u.gamification.totalGamesPlayed += 1;
                await u.save();
              }
            }
          }
        }

        await game.save();

        // Broadcast move/game state update to room
        io.to(roomName).emit('moveMade', {
          move,
          gameState,
          status: game.status,
          winner: game.winner,
          isDraw
        });
      } catch (err) {
        console.error('Error handling move update:', err);
      }
    });

    // Disconnect Handler
    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);
      
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        
        // Remove from gaming queues
        for (const gType of Object.keys(queues)) {
          queues[gType] = queues[gType].filter(item => item.userId !== socket.userId);
        }

        try {
          await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastSeen: new Date() });
          io.emit('userStatus', { userId: socket.userId, isOnline: false });
        } catch (err) {
          console.error('Error updating status on disconnect:', err);
        }
      }
    });
  });
}
