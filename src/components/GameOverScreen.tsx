interface GameOverScreenProps {
  score: number
  highScore: number
  kills: number
  onRestart: () => void
}

export default function GameOverScreen({
  score,
  highScore,
  kills,
  onRestart,
}: GameOverScreenProps) {
  const isNewHighScore = score >= highScore && score > 10

  return (
    <div className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center z-50 gap-6 p-8 backdrop-blur-sm">
      {/* Game Over Title */}
      <h1 className="text-5xl font-bold text-red-500 mb-2">
        💀 GAME OVER
      </h1>

      {/* New high score celebration */}
      {isNewHighScore && (
        <div className="text-yellow-400 text-xl font-bold animate-bounce">
          🎉 NEW HIGH SCORE! 🎉
        </div>
      )}

      {/* Stats */}
      <div className="bg-white/10 rounded-xl p-6 min-w-[200px]">
        <div className="text-center mb-4">
          <div className="text-gray-400 text-sm">YOUR LENGTH</div>
          <div className="text-4xl font-bold text-white">{score}</div>
        </div>

        <div className="flex justify-around gap-6 text-center">
          <div>
            <div className="text-gray-400 text-xs">HIGH SCORE</div>
            <div className="text-xl font-bold text-green-400">{highScore}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs">KILLS</div>
            <div className="text-xl font-bold text-red-400">{kills}</div>
          </div>
        </div>
      </div>

      {/* Play Again Button */}
      <button
        onClick={onRestart}
        className="px-10 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xl font-bold rounded-full shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 transition-all active:scale-95"
      >
        PLAY AGAIN
      </button>

      {/* Death message */}
      <p className="text-gray-500 text-sm">
        You crashed into another snake!
      </p>
    </div>
  )
}
