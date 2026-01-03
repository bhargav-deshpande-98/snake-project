interface StartScreenProps {
  onStart: () => void
}

export default function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a2e]/95 to-[#16213e]/95 flex flex-col justify-center items-center z-50 gap-8 p-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 mb-2">
          🐍 SNAKE.IO
        </h1>
        <p className="text-gray-400">Eat, grow, survive!</p>
      </div>

      {/* Snake animation */}
      <div className="flex gap-1">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600"
            style={{
              animation: `pulse 1s ease-in-out ${i * 0.1}s infinite`,
              transform: `scale(${1 - i * 0.08})`,
            }}
          />
        ))}
      </div>

      {/* Play button */}
      <button
        onClick={onStart}
        className="px-12 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-2xl font-bold rounded-full shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 transition-all active:scale-95"
      >
        PLAY
      </button>

      {/* Instructions */}
      <div className="text-gray-400 text-center text-sm max-w-xs">
        <p className="mb-2">🎮 <strong>Touch & drag</strong> to steer</p>
        <p className="mb-2">⚡ <strong>Hold</strong> to boost (uses length)</p>
        <p>💀 <strong>Don't hit</strong> other snakes!</p>
      </div>

      {/* Tips */}
      <div className="absolute bottom-8 text-gray-500 text-xs text-center">
        <p>Eat glowing orbs to grow</p>
        <p>Defeated snakes drop food</p>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: translateY(0); }
          50% { opacity: 0.7; transform: translateY(-5px); }
        }
      `}</style>
    </div>
  )
}
