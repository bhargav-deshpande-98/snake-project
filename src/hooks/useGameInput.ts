import { useEffect, useCallback, useRef } from 'react'
import type { TouchInfo } from '@/game/types'

interface UseGameInputProps {
  onJoystickMove: (active: boolean, baseX: number, baseY: number, currentX: number, currentY: number) => void
  onBoost: (boosting: boolean) => void
  isPlaying: boolean
  canvasRef: React.RefObject<HTMLCanvasElement>
}

export function useGameInput({
  onJoystickMove,
  onBoost,
  isPlaying,
  canvasRef,
}: UseGameInputProps) {
  const touchRef = useRef<TouchInfo | null>(null)
  const boostTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Touch start - create joystick at touch position
  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (!isPlaying) return
      e.preventDefault()

      const touch = e.touches[0]
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top

      touchRef.current = {
        identifier: touch.identifier,
        startX: x,
        startY: y,
      }

      onJoystickMove(true, x, y, x, y)

      // Start boost detection (long press)
      boostTimeoutRef.current = setTimeout(() => {
        onBoost(true)
      }, 200)
    },
    [isPlaying, canvasRef, onJoystickMove, onBoost]
  )

  // Touch move - update joystick
  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isPlaying || !touchRef.current) return
      e.preventDefault()

      const touch = Array.from(e.touches).find(
        (t) => t.identifier === touchRef.current?.identifier
      )
      if (!touch) return

      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top

      onJoystickMove(true, touchRef.current.startX, touchRef.current.startY, x, y)
    },
    [isPlaying, canvasRef, onJoystickMove]
  )

  // Touch end - release joystick
  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (!touchRef.current) return
      e.preventDefault()

      const touch = Array.from(e.changedTouches).find(
        (t) => t.identifier === touchRef.current?.identifier
      )
      if (!touch) return

      touchRef.current = null
      onJoystickMove(false, 0, 0, 0, 0)
      onBoost(false)

      // Clear boost timeout
      if (boostTimeoutRef.current) {
        clearTimeout(boostTimeoutRef.current)
        boostTimeoutRef.current = null
      }
    },
    [onJoystickMove, onBoost]
  )

  // Mouse controls (for desktop testing)
  const handleMouseDown = useCallback(
    (e: MouseEvent) => {
      if (!isPlaying) return

      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      touchRef.current = {
        identifier: -1,
        startX: x,
        startY: y,
      }

      onJoystickMove(true, x, y, x, y)
    },
    [isPlaying, canvasRef, onJoystickMove]
  )

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isPlaying || !touchRef.current) return

      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      onJoystickMove(true, touchRef.current.startX, touchRef.current.startY, x, y)
    },
    [isPlaying, canvasRef, onJoystickMove]
  )

  const handleMouseUp = useCallback(() => {
    if (!touchRef.current) return

    touchRef.current = null
    onJoystickMove(false, 0, 0, 0, 0)
    onBoost(false)
  }, [onJoystickMove, onBoost])

  // Keyboard controls
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isPlaying) return

      if (e.code === 'Space') {
        e.preventDefault()
        onBoost(true)
      }
    },
    [isPlaying, onBoost]
  )

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        onBoost(false)
      }
    },
    [onBoost]
  )

  // Set up event listeners
  useEffect(() => {
    const canvas = canvasRef.current

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)

    if (canvas) {
      canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
      canvas.addEventListener('touchend', handleTouchEnd, { passive: false })
      canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false })

      canvas.addEventListener('mousedown', handleMouseDown)
      canvas.addEventListener('mousemove', handleMouseMove)
      canvas.addEventListener('mouseup', handleMouseUp)
      canvas.addEventListener('mouseleave', handleMouseUp)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)

      if (canvas) {
        canvas.removeEventListener('touchstart', handleTouchStart)
        canvas.removeEventListener('touchmove', handleTouchMove)
        canvas.removeEventListener('touchend', handleTouchEnd)
        canvas.removeEventListener('touchcancel', handleTouchEnd)

        canvas.removeEventListener('mousedown', handleMouseDown)
        canvas.removeEventListener('mousemove', handleMouseMove)
        canvas.removeEventListener('mouseup', handleMouseUp)
        canvas.removeEventListener('mouseleave', handleMouseUp)
      }

      if (boostTimeoutRef.current) {
        clearTimeout(boostTimeoutRef.current)
      }
    }
  }, [
    canvasRef,
    handleKeyDown,
    handleKeyUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  ])
}
