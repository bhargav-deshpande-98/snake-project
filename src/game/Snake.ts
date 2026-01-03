import {
  INITIAL_SNAKE_LENGTH,
  SEGMENT_RADIUS,
  SEGMENT_SPACING,
  BASE_SPEED,
  BOOST_SPEED,
  BOOST_COST,
  MIN_BOOST_LENGTH,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  COLORS,
} from './constants'
import type { Snake, Segment, SnakePalette } from './types'

let snakeIdCounter = 0

export function createSnake(
  x: number,
  y: number,
  isPlayer: boolean,
  name: string,
  palette?: SnakePalette
): Snake {
  const segments: Segment[] = []
  const angle = Math.random() * Math.PI * 2

  // Create initial segments behind the head
  for (let i = 0; i < INITIAL_SNAKE_LENGTH; i++) {
    segments.push({
      x: x - Math.cos(angle) * i * SEGMENT_SPACING,
      y: y - Math.sin(angle) * i * SEGMENT_SPACING,
    })
  }

  const selectedPalette =
    palette || COLORS.snakePalettes[Math.floor(Math.random() * COLORS.snakePalettes.length)]

  return {
    id: `snake_${snakeIdCounter++}`,
    segments,
    angle,
    targetAngle: angle,
    speed: BASE_SPEED,
    isBoosting: false,
    isPlayer,
    palette: selectedPalette,
    name,
    isAlive: true,
  }
}

export function updateSnake(snake: Snake, dt: number): Snake {
  if (!snake.isAlive) return snake

  const updatedSnake = { ...snake, segments: [...snake.segments] }

  // Smooth angle interpolation
  let angleDiff = updatedSnake.targetAngle - updatedSnake.angle
  
  // Normalize angle difference to [-PI, PI]
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2

  // Turn speed based on snake length (longer = slower turning)
  const turnSpeed = 0.15 - Math.min(0.1, updatedSnake.segments.length * 0.0005)
  updatedSnake.angle += angleDiff * turnSpeed

  // Determine speed
  const canBoost = updatedSnake.segments.length > MIN_BOOST_LENGTH
  const actuallyBoosting = updatedSnake.isBoosting && canBoost
  updatedSnake.speed = actuallyBoosting ? BOOST_SPEED : BASE_SPEED

  // Move head
  const head = updatedSnake.segments[0]
  const newHeadX = head.x + Math.cos(updatedSnake.angle) * updatedSnake.speed
  const newHeadY = head.y + Math.sin(updatedSnake.angle) * updatedSnake.speed

  // Wrap around world edges
  const wrappedX = ((newHeadX % WORLD_WIDTH) + WORLD_WIDTH) % WORLD_WIDTH
  const wrappedY = ((newHeadY % WORLD_HEIGHT) + WORLD_HEIGHT) % WORLD_HEIGHT

  // Add new head position
  updatedSnake.segments.unshift({ x: wrappedX, y: wrappedY })

  // Remove tail (or more if boosting)
  if (actuallyBoosting) {
    // Lose length while boosting
    const segmentsToRemove = Math.ceil(BOOST_COST)
    for (let i = 0; i < segmentsToRemove && updatedSnake.segments.length > MIN_BOOST_LENGTH; i++) {
      updatedSnake.segments.pop()
    }
  } else {
    updatedSnake.segments.pop()
  }

  return updatedSnake
}

export function growSnake(snake: Snake, amount: number): Snake {
  const updatedSnake = { ...snake, segments: [...snake.segments] }
  const tail = updatedSnake.segments[updatedSnake.segments.length - 1]

  for (let i = 0; i < amount; i++) {
    updatedSnake.segments.push({ ...tail })
  }

  return updatedSnake
}

export function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: Snake,
  camera: { x: number; y: number; zoom: number },
  canvasWidth: number,
  canvasHeight: number
) {
  if (!snake.isAlive || snake.segments.length === 0) return

  const { palette } = snake

  // Draw segments from tail to head
  for (let i = snake.segments.length - 1; i >= 0; i--) {
    const segment = snake.segments[i]
    
    // Convert world position to screen position
    const screenX = (segment.x - camera.x) * camera.zoom + canvasWidth / 2
    const screenY = (segment.y - camera.y) * camera.zoom + canvasHeight / 2

    // Skip if off screen
    if (
      screenX < -50 ||
      screenX > canvasWidth + 50 ||
      screenY < -50 ||
      screenY > canvasHeight + 50
    ) {
      continue
    }

    const radius = SEGMENT_RADIUS * camera.zoom
    const isHead = i === 0

    // Segment body
    ctx.beginPath()
    ctx.arc(screenX, screenY, radius, 0, Math.PI * 2)
    ctx.fillStyle = isHead ? palette.head : palette.body
    ctx.fill()

    // Pattern on body segments
    if (!isHead && i % 3 === 0) {
      ctx.beginPath()
      ctx.arc(screenX, screenY, radius * 0.5, 0, Math.PI * 2)
      ctx.fillStyle = palette.pattern
      ctx.fill()
    }

    // Draw head details
    if (isHead) {
      // Eyes
      const eyeOffset = radius * 0.4
      const eyeRadius = radius * 0.3
      const pupilRadius = radius * 0.15

      // Left eye
      const leftEyeX = screenX + Math.cos(snake.angle - 0.5) * eyeOffset
      const leftEyeY = screenY + Math.sin(snake.angle - 0.5) * eyeOffset

      ctx.beginPath()
      ctx.arc(leftEyeX, leftEyeY, eyeRadius, 0, Math.PI * 2)
      ctx.fillStyle = 'white'
      ctx.fill()

      ctx.beginPath()
      ctx.arc(
        leftEyeX + Math.cos(snake.angle) * pupilRadius * 0.5,
        leftEyeY + Math.sin(snake.angle) * pupilRadius * 0.5,
        pupilRadius,
        0,
        Math.PI * 2
      )
      ctx.fillStyle = 'black'
      ctx.fill()

      // Right eye
      const rightEyeX = screenX + Math.cos(snake.angle + 0.5) * eyeOffset
      const rightEyeY = screenY + Math.sin(snake.angle + 0.5) * eyeOffset

      ctx.beginPath()
      ctx.arc(rightEyeX, rightEyeY, eyeRadius, 0, Math.PI * 2)
      ctx.fillStyle = 'white'
      ctx.fill()

      ctx.beginPath()
      ctx.arc(
        rightEyeX + Math.cos(snake.angle) * pupilRadius * 0.5,
        rightEyeY + Math.sin(snake.angle) * pupilRadius * 0.5,
        pupilRadius,
        0,
        Math.PI * 2
      )
      ctx.fillStyle = 'black'
      ctx.fill()

      // Glow effect when boosting
      if (snake.isBoosting) {
        ctx.beginPath()
        ctx.arc(screenX, screenY, radius * 1.5, 0, Math.PI * 2)
        const gradient = ctx.createRadialGradient(
          screenX, screenY, radius,
          screenX, screenY, radius * 1.5
        )
        gradient.addColorStop(0, `${palette.head}88`)
        gradient.addColorStop(1, `${palette.head}00`)
        ctx.fillStyle = gradient
        ctx.fill()
      }
    }
  }

  // Draw name above head
  const head = snake.segments[0]
  const nameX = (head.x - camera.x) * camera.zoom + canvasWidth / 2
  const nameY = (head.y - camera.y) * camera.zoom + canvasHeight / 2 - SEGMENT_RADIUS * camera.zoom - 15

  ctx.font = `bold ${12 * camera.zoom}px Arial`
  ctx.textAlign = 'center'
  ctx.fillStyle = 'white'
  ctx.strokeStyle = 'black'
  ctx.lineWidth = 3
  ctx.strokeText(snake.name, nameX, nameY)
  ctx.fillText(snake.name, nameX, nameY)

  // Draw length below name
  ctx.font = `${10 * camera.zoom}px Arial`
  ctx.fillStyle = '#aaa'
  ctx.fillText(`${snake.segments.length}`, nameX, nameY + 12 * camera.zoom)
}

export function checkSnakeCollision(snake1: Snake, snake2: Snake): boolean {
  if (!snake1.isAlive || !snake2.isAlive) return false
  if (snake1.id === snake2.id) return false

  const head = snake1.segments[0]
  const collisionRadius = SEGMENT_RADIUS * 1.8

  // Check if snake1's head hits any segment of snake2 (except head)
  for (let i = 1; i < snake2.segments.length; i++) {
    const segment = snake2.segments[i]
    const dx = head.x - segment.x
    const dy = head.y - segment.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < collisionRadius) {
      return true
    }
  }

  return false
}

export function getSnakeLength(snake: Snake): number {
  return snake.segments.length
}
