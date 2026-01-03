import type { LeaderboardEntry } from '@/game/types'

interface GameUIProps {
  score: number
  kills: number
  leaderboard: LeaderboardEntry[]
}

export default function GameUI({ score, kills, leaderboard }: GameUIProps) {
  return (
    <>
      {/* Score display - top left */}
      <div className="absolute top-4 left-4 pointer-events-none z-10">
        <div className="bg-black/50 rounded-lg px-4 py-2 backdrop-blur-sm">
          <div className="text-white font-bold text-2xl">{score}</div>
          <div className="text-gray-400 text-xs">LENGTH</div>
        </div>
        
        {kills > 0 && (
          <div className="bg-black/50 rounded-lg px-4 py-2 backdrop-blur-sm mt-2">
            <div className="text-red-400 font-bold text-lg">💀 {kills}</div>
            <div className="text-gray-400 text-xs">KILLS</div>
          </div>
        )}
      </div>

      {/* Leaderboard - top right */}
      <div className="absolute top-4 right-4 pointer-events-none z-10">
        <div className="bg-black/50 rounded-lg px-4 py-3 backdrop-blur-sm min-w-[140px]">
          <div className="text-gray-400 text-xs mb-2 font-semibold">LEADERBOARD</div>
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className={`flex justify-between items-center py-1 text-sm ${
                entry.isPlayer ? 'text-green-400 font-bold' : 'text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-gray-500 w-4">{index + 1}.</span>
                <span className="truncate max-w-[80px]">{entry.name}</span>
              </span>
              <span className="text-gray-400">{entry.length}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Boost indicator - bottom center */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 pointer-events-none z-10">
        <div className="text-white/50 text-xs text-center">
          HOLD TO BOOST
        </div>
      </div>
    </>
  )
}
