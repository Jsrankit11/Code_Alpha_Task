import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, Trophy, Users, Loader, Target, Calendar, UserCheck, Play } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import API from '../services/api';
import { toast } from 'react-hot-toast';

const Gaming = () => {
  const { userInfo } = useContext(AuthContext);
  const socket = useSocket();

  const [leaderboard, setLeaderboard] = useState([]);
  const [gamesHistory, setGamesHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Matchmaking states
  const [searchingGame, setSearchingGame] = useState(null); // 'chess' or 'tictactoe'
  const [activeGame, setActiveGame] = useState(null);       // game object from match
  const [gameSymbol, setGameSymbol] = useState('');         // 'X' or 'O', 'white' or 'black'
  const [opponent, setOpponent] = useState(null);
  const [gameTurn, setGameTurn] = useState('');

  // Tic Tac Toe board state
  const [tttBoard, setTttBoard] = useState(Array(9).fill(null));

  // Claim reward state
  const [streak, setStreak] = useState(0);
  const [xpPoints, setXpPoints] = useState(0);

  const fetchGamingHubData = async () => {
    try {
      const leaderRes = await API.get('/api/games/leaderboard');
      setLeaderboard(leaderRes.data);

      const historyRes = await API.get('/api/games/history');
      setGamesHistory(historyRes.data || []);

      setStreak(userInfo?.gamification?.dailyStreak || 0);
      setXpPoints(userInfo?.gamification?.xpPoints || 0);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching gaming details:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGamingHubData();
  }, []);

  // Socket triggers for gaming matches
  useEffect(() => {
    if (!socket) return;

    const handleGameStart = (data) => {
      const { gameId, gameType, gameState, player1, player2 } = data;
      setSearchingGame(null);
      
      const isP1 = player1._id === userInfo._id;
      const me = isP1 ? player1 : player2;
      const op = isP1 ? player2 : player1;
      
      setOpponent(op);
      setGameSymbol(me.symbol);
      setGameTurn(gameState.turn);
      setActiveGame({ id: gameId, type: gameType, status: 'active' });

      if (gameType === 'tictactoe') {
        setTttBoard(gameState.board);
      }
      toast.success(`Match established! Opponent: @${op.username}`);
    };

    const handleMoveMade = (data) => {
      const { move, gameState, status, winner, isDraw } = data;
      
      setGameTurn(gameState.turn);
      
      if (activeGame && activeGame.type === 'tictactoe') {
        setTttBoard(gameState.board);
      }

      if (status === 'completed') {
        if (winner) {
          const isWinner = winner === userInfo._id;
          toast(isWinner ? '🎉 VICTORY! You won 150 XP!' : '💀 DEFEAT! Opponent won.', {
            icon: isWinner ? '🥇' : '🏳️',
            style: { background: '#1e1b4b', color: '#fff' }
          });
        } else if (isDraw) {
          toast.success('🤝 Match ended in a DRAW. Both gain 50 XP.');
        }
        
        // Reset match variables
        setTimeout(() => {
          setActiveGame(null);
          setOpponent(null);
          setTttBoard(Array(9).fill(null));
          fetchGamingHubData();
        }, 4000);
      }
    };

    socket.on('gameStart', handleGameStart);
    socket.on('moveMade', handleMoveMade);

    return () => {
      socket.off('gameStart', handleGameStart);
      socket.off('moveMade', handleMoveMade);
    };
  }, [socket, userInfo, activeGame]);

  const handleStartMatchmaking = (gameType) => {
    if (!socket) {
      toast.error('Socket offline. Re-establishing matrix...');
      return;
    }
    setSearchingGame(gameType);
    socket.emit('joinQueue', { gameType, userId: userInfo._id });
  };

  const handleCancelMatchmaking = () => {
    if (socket && searchingGame) {
      socket.emit('leaveQueue', { gameType: searchingGame, userId: userInfo._id });
    }
    setSearchingGame(null);
  };

  // Tic Tac Toe Move submission
  const handleTttCellClick = (idx) => {
    if (tttBoard[idx] || gameTurn !== gameSymbol || !activeGame) return;

    const newBoard = [...tttBoard];
    newBoard[idx] = gameSymbol;
    setTttBoard(newBoard);

    // Evaluate Win patterns
    const winPatterns = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];

    let winnerId = null;
    let isDraw = false;

    const checkWin = winPatterns.some((pattern) => {
      const [a, b, c] = pattern;
      return newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c];
    });

    if (checkWin) {
      winnerId = userInfo._id;
    } else if (newBoard.every((cell) => cell !== null)) {
      isDraw = true;
    }

    const nextTurnSymbol = gameSymbol === 'X' ? 'O' : 'X';

    socket.emit('makeMove', {
      gameId: activeGame.id,
      move: { cell: idx },
      gameState: { board: newBoard, turn: nextTurnSymbol },
      winnerId,
      isDraw,
    });
  };

  const handleClaimDailyReward = async () => {
    try {
      const { data } = await API.post('/api/games/reward');
      toast.success(data.message);
      setStreak(data.dailyStreak);
      setXpPoints(data.xpPoints);
      fetchGamingHubData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to claim daily reward');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 relative font-sans">
      
      {/* Platform background glow */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" />

      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Banner with Streak collector */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative overflow-hidden">
          <div className="space-y-1">
            <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Gaming Arena
            </h1>
            <p className="text-xs text-slate-500">Compete on socket networks, unlock badges, and earn daily multiplier XP.</p>
          </div>

          <div className="flex gap-4 items-center shrink-0">
            <div className="text-center bg-slate-950/50 border border-slate-800/80 px-4 py-2.5 rounded-2xl flex flex-col items-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Streak</span>
              <span className="text-lg font-black text-indigo-400">{streak} Days</span>
            </div>
            
            <button
              onClick={handleClaimDailyReward}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition hover:shadow-indigo-500/10 hover:shadow-xl active:scale-95"
            >
              <Calendar size={16} />
              <span>Claim Login XP</span>
            </button>
          </div>
        </div>

        {/* Live Gameplay Panel or Lobby */}
        <AnimatePresence mode="wait">
          {searchingGame ? (
            /* Matchmaking radar screen */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-slate-900 border border-indigo-500/20 rounded-3xl p-12 text-center space-y-6 flex flex-col items-center justify-center max-w-xl mx-auto shadow-2xl relative"
            >
              <div className="absolute w-44 h-44 rounded-full border border-indigo-500/20 animate-ping pointer-events-none" />
              <div className="w-24 h-24 rounded-full bg-indigo-500/5 border border-indigo-500/30 flex items-center justify-center relative">
                <Loader className="animate-spin text-indigo-400" size={32} />
              </div>
              
              <div className="space-y-1">
                <h3 className="text-xl font-bold uppercase tracking-widest text-indigo-400">Matchmaking Radar</h3>
                <p className="text-xs text-slate-500">Searching active grid sockets for game: <span className="font-bold text-slate-300 capitalize">{searchingGame}</span></p>
              </div>

              <button
                onClick={handleCancelMatchmaking}
                className="px-6 py-2 border border-red-500/50 hover:bg-red-950/20 text-red-400 rounded-xl text-xxs font-bold uppercase tracking-wider transition"
              >
                Abort Search
              </button>
            </motion.div>
          ) : activeGame ? (
            /* Active Game Board display */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl mx-auto shadow-2xl text-center space-y-6"
            >
              <div className="flex justify-between items-center bg-slate-950/50 border border-slate-800/80 px-4 py-3 rounded-2xl">
                <div className="text-left flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-300">me</span>
                  <div>
                    <p className="text-xs font-bold text-white">@{userInfo.username}</p>
                    <p className="text-[10px] text-indigo-400">Playing: {gameSymbol}</p>
                  </div>
                </div>
                
                <span className="text-xs text-slate-500 font-bold uppercase tracking-widest animate-pulse">VS</span>

                <div className="text-right flex items-center gap-2.5">
                  <div>
                    <p className="text-xs font-bold text-white">@{opponent?.username}</p>
                    <p className="text-[10px] text-purple-400">Playing: {gameSymbol === 'X' ? 'O' : 'X'}</p>
                  </div>
                  <img src={opponent?.avatar} alt="Opponent" className="w-8 h-8 rounded-lg object-cover" />
                </div>
              </div>

              {/* Turn indicator status */}
              <div className="text-sm font-semibold tracking-wider text-slate-300">
                {gameTurn === gameSymbol ? (
                  <span className="text-green-400 font-bold animate-pulse">Your Turn 🎯</span>
                ) : (
                  <span className="text-slate-500">Opponent is thinking...</span>
                )}
              </div>

              {/* Tic Tac Toe Board */}
              {activeGame.type === 'tictactoe' && (
                <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto aspect-square">
                  {tttBoard.map((cell, idx) => (
                    <button
                      key={idx}
                      disabled={cell !== null || gameTurn !== gameSymbol}
                      onClick={() => handleTttCellClick(idx)}
                      className={`rounded-2xl border bg-slate-950/80 flex items-center justify-center text-3xl font-black transition duration-200 ${
                        cell === 'X' 
                          ? 'text-indigo-400 border-indigo-500/30' 
                          : cell === 'O' 
                          ? 'text-pink-500 border-pink-500/30' 
                          : 'border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900/50'
                      }`}
                    >
                      {cell}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            /* Matchmaking grid selection */
            <div className="grid md:grid-cols-12 gap-8">
              {/* Games Grid selection list */}
              <div className="md:col-span-8 space-y-6">
                <h2 className="text-lg font-bold tracking-wider text-slate-400 uppercase">Interactive matches</h2>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { id: 'tictactoe', name: 'Tic Tac Toe', desc: 'Sync grid choices on live sockets.', icon: '⭕', label: 'Play Live' },
                    { id: 'chess', name: 'Chess matches', desc: 'Futuristic multiplayer tactical checker.', icon: '♟️', label: 'Matchmaking' },
                    { id: 'memory', name: 'Memory Match', desc: 'Match identical pixel grids.', icon: '🧠', label: 'Singleplayer' },
                    { id: 'quiz', name: 'Quiz Battle', desc: 'Answer complex developer questions.', icon: '❓', label: 'Singleplayer' },
                  ].map((g) => (
                    <div
                      key={g.id}
                      className="bg-slate-900 border border-slate-800 rounded-3xl p-5 hover:border-indigo-500/30 transition-all hover:shadow-indigo-500/5 hover:shadow-xl flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-4xl block mb-3">{g.icon}</span>
                        <h3 className="text-base font-bold text-white mb-1">{g.name}</h3>
                        <p className="text-[11px] text-slate-400 leading-relaxed mb-4">{g.desc}</p>
                      </div>

                      <button
                        onClick={() => handleStartMatchmaking(g.id)}
                        className="w-full py-2 bg-slate-950 hover:bg-indigo-500 hover:text-white rounded-xl text-xxs font-bold uppercase tracking-wider transition border border-slate-800 hover:border-none flex items-center justify-center gap-1.5"
                      >
                        <Play size={12} />
                        <span>{g.label}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/*Leaderboard board side container */}
              <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
                  <Trophy className="text-yellow-500" size={20} />
                  <h2 className="text-sm font-bold tracking-wider uppercase text-slate-400">XP Global Rankings</h2>
                </div>

                <div className="space-y-4">
                  {leaderboard.map((player, idx) => (
                    <div
                      key={player._id}
                      className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-950/45 border border-slate-900"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold w-4 text-slate-500 text-center">
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                        </span>
                        <img src={player.avatar} alt="Profile" className="w-8 h-8 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-white">@{player.username}</p>
                          <p className="text-[10px] text-slate-500">Lvl {player.gamification?.level || 1}</p>
                        </div>
                      </div>
                      <span className="font-bold text-indigo-400">{player.gamification?.xpPoints.toLocaleString()} XP</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Gaming;
