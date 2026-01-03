import { useRef, useState, useCallback, useEffect } from 'react'
import { useGameLoop, useGameInput, useCanvasSetup } from '@/hooks'
import {
  initializeGame,
  updateGame,
  renderGame,
  updateJoystick,
  setPlayerBoosting,
  type GameData,
  JOYSTICK,
} from '@/game'
import StartScreen from './StartScreen'
import GameOverScreen from './GameOverScreen'
import GameUI from './GameUI'
import Joystick from './Joystick'

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameData, setGameData] = useState<GameData | null>(null)
  const gameDataRef = useRef<GameData | null>(null)

  // Canvas setup
  const { width, height } = useCanvasSetup(canvasRef, containerRef)

  // Initialize game
  useEffect(() => {
    const initialData = initializeGame()
    setGameData(initialData)
    gameDataRef.current = initialData
  }, [])

  // Keep ref in sync with state
  useEffect(() => {
    gameDataRef.current = gameData
  }, [gameData])

  // Start game handler
  const handleStart = useCallback(() => {
    const newGame = initializeGame()
    newGame.gameState = 'playing'
    setGameData(newGame)
    gameDataRef.current = newGame
  }, [])

  // Joystick handler
  const handleJoystickMove = useCallback(
    (active: boolean, baseX: number, baseY: number, currentX: number, currentY: number) => {
      if (!gameDataRef.current) return
      const updated = updateJoystick(gameDataRef.current, active, baseX, baseY, currentX, currentY)
      setGameData(updated)
      gameDataRef.current = updated
    },
    []
  )

  // Boost handler
  const handleBoost = useCallback((boosting: boolean) => {
    if (!gameDataRef.current) return
    const updated = setPlayerBoosting(gameDataRef.current, boosting)
    setGameData(updated)
    gameDataRef.current = updated
  }, [])

  // Input handling
  useGameInput({
    onJoystickMove: handleJoystickMove,
    onBoost: handleBoost,
    isPlaying: gameData?.gameState === 'playing',
    canvasRef,
  })

  // Game loop callback
  const gameLoopCallback = useCallback(
    (dt: number) => {
      if (!gameDataRef.current || !canvasRef.current) return

      // Update game state
      const updated = updateGame(gameDataRef.current, dt)

      // Only update state if something changed
      if (updated !== gameDataRef.current) {
        setGameData(updated)
        gameDataRef.current = updated
      }

      // Render
      const ctx = canvasRef.current.getContext('2d')
      if (ctx && width > 0 && height > 0) {
        renderGame(ctx, updated, width, height)

        // Draw joystick overlay if active
        if (updated.joystick.active) {
          drawJoystickOverlay(ctx, updated.joystick)
        }
      }
    },
    [width, height]
  )

  // Run game loop
  useGameLoop(
    gameLoopCallback,
    gameData?.gameState === 'playing' || gameData?.gameState === 'gameover'
  )

  return (
    <div
      ref={containerRef}
      className="game-container relative w-screen h-screen overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="game-canvas w-full h-full block touch-none"
      />

      {gameData && (
        <>
          {gameData.gameState === 'playing' && (
            <GameUI
              score={gameData.score}
              kills={gameData.kills}
              leaderboard={gameData.leaderboard}
            />
          )}

          {gameData.gameState === 'start' && <StartScreen onStart={handleStart} />}

          {gameData.gameState === 'gameover' && (
            <GameOverScreen
              score={gameData.score}
              highScore={gameData.highScore}
              kills={gameData.kills}
              onRestart={handleStart}
            />
          )}
        </>
      )}
    </div>
  )
}

function drawJoystickOverlay(
  ctx: CanvasRenderingContext2D,
  joystick: GameData['joystick']
) {
  // Outer circle
  ctx.beginPath()
  ctx.arc(joystick.baseX, joystick.baseY, JOYSTICK.outerRadius, 0, Math.PI * 2)
  ctx.fillStyle = `rgba(255, 255, 255, ${JOYSTICK.opacity * 0.3})`
  ctx.fill()
  ctx.strokeStyle = `rgba(255, 255, 255, ${JOYSTICK.opacity})`
  ctx.lineWidth = 2
  ctx.stroke()

  // Inner stick
  ctx.beginPath()
  ctx.arc(joystick.stickX, joystick.stickY, JOYSTICK.innerRadius, 0, Math.PI * 2)
  ctx.fillStyle = `rgba(255, 255, 255, ${JOYSTICK.opacity})`
  ctx.fill()
}
