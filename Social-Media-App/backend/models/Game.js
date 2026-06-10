import mongoose from 'mongoose';

const GameSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ['chess', 'tictactoe', 'memory-match', 'quiz-battle'],
    },
    player1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    player2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    loser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'abandoned'],
      default: 'pending',
    },
    gameState: mongoose.Schema.Types.Mixed,
    duration: Number,
    moves: [
      {
        player: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        move: String,
        timestamp: Date,
      },
    ],
    player1Score: {
      type: Number,
      default: 0,
    },
    player2Score: {
      type: Number,
      default: 0,
    },
    xpReward: {
      type: Number,
      default: 0,
    },
    startedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Game', GameSchema);
