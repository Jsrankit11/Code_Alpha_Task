import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Trophy, Users } from 'lucide-react';

const Gaming = () => {
  const [games] = useState([
    { id: 1, name: 'Chess', icon: '♟️', players: 1234, status: 'Active Games', avgWaitTime: '30s' },
    { id: 2, name: 'Tic Tac Toe', icon: '⭕', players: 2456, status: 'Waiting', avgWaitTime: '15s' },
    { id: 3, name: 'Memory Match', icon: '🧠', players: 892, status: 'Active Games', avgWaitTime: '45s' },
    { id: 4, name: 'Quiz Battle', icon: '❓', players: 3421, status: 'Active Games', avgWaitTime: '20s' },
  ]);

  const [leaderboard] = useState([
    { rank: 1, username: 'Gamer_Pro', xp: 15420, wins: 342, level: 25 },
    { rank: 2, username: 'QuizMaster', xp: 14580, wins: 298, level: 24 },
    { rank: 3, username: 'ChessKing', xp: 13920, wins: 276, level: 23 },
    { rank: 4, username: 'MemoryGenius', xp: 12840, wins: 251, level: 22 },
    { rank: 5, username: 'Streamer_X', xp: 11760, wins: 228, level: 21 },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            AntiGravity Gaming Arena
          </motion.h1>
          <p className="text-slate-600 dark:text-slate-400">Compete, win rewards, and climb the leaderboard</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Games List */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-6">Available Games</h2>
            <div className="grid gap-4">
              {games.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-slate-800 rounded-lg p-6 hover:shadow-lg transition hover:scale-105 cursor-pointer"
                >
                  <div className="flex items-center gap-6">
                    <div className="text-6xl">{game.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2">{game.name}</h3>
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-indigo-500" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">{game.players} players</span>
                        </div>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm">
                          {game.status}
                        </span>
                        <span className="text-sm text-slate-500">Avg wait: {game.avgWaitTime}</span>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 bg-indigo-500 text-white rounded-lg font-semibold hover:bg-indigo-600"
                    >
                      Play Now
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="md:col-span-1">
            <div className="bg-white dark:bg-slate-800 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-6">
                <Trophy className="text-yellow-500" size={24} />
                <h2 className="text-2xl font-bold">Leaderboard</h2>
              </div>

              <div className="space-y-3">
                {leaderboard.map((player, index) => (
                  <motion.div
                    key={player.rank}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-3 rounded-lg flex items-center gap-3 ${
                      index === 0
                        ? 'bg-yellow-100 dark:bg-yellow-900/30'
                        : index === 1
                        ? 'bg-slate-200 dark:bg-slate-700'
                        : index === 2
                        ? 'bg-orange-100 dark:bg-orange-900/30'
                        : 'bg-slate-100 dark:bg-slate-700/50'
                    }`}
                  >
                    <div className="font-bold text-lg w-8 text-center">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${player.rank}`}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{player.username}</p>
                      <p className="text-xs text-slate-500">Lvl {player.level} • {player.wins} wins</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600 dark:text-indigo-400">{player.xp.toLocaleString()} XP</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gaming;
