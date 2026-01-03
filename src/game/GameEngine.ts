import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  GRID_SIZE,
  FOOD_COUNT,
  AI_SNAKE_COUNT,
  COLORS,
} from './constants'
import type { GameData, Camera, JoystickState, LeaderboardEntry, Snake } from './types'
import { createSnake, updateSnake, growSnake, drawSnake, checkSnakeCollision, getSnakeLength } from './Snake'
import { spawnInitialFood, createFood, createFoodFromSnake, drawFood, checkFoodCollision } from './Food'
import { createAISnake, updateAISnake, respawnAISnake } from './AISnake'

// ============================================
// GAME INITIALIZATION
// ============================================

export function initializeGame(): GameData {
  const playerX = WORLD_WIDTH / 2
  const playerY = WORLD_HEIGHT / 2
  const player = createSnake(playerX, playerY, true, 'You', COLORS.snakePalettes[0])

  const aiSnakes: Snake[] = []
  for (let i = 0; i < AI_SNAKE_COUNT; i++) {
    aiSnakes.push(createAISnake())
  }

  const food = spawnInitialFood(FOOD_COUNT)

  return {
    gameState: 'start',
    player,
    aiSnakes,
    food,
    camera: {
      x: playerX,
      y: playerY,
      zoom: 1,
    },
    joystick: {
      active: false,
      baseX: 0,
      baseY: 0,
      stickX: 0,
      stickY: 0,
      angle: 0,
      distance: 0,
    },
    score: 0,
    highScore: parseInt(localStorage.getItem('snakeHighScore') || '0'),
    kills: 0,
    leaderboard: [],
  }
}

// ============================================
// GAME UPDATE
// ============================================

export function updateGame(gameData: GameData, dt: number): GameData {
  if (gameData.gameState !== 'playing' || !gameData.player) {
    return gameData
  }

  let updatedData = { ...gameData }
  let player = gameData.player
  let aiSnakes = [...gameData.aiSnakes]
  let food = [...gameData.food]
  let kills = gameData.kills

  // Update player direction based on joystick
  if (updatedData.joystick.active && updatedData.joystick.distance > 10) {
    player = {
      ...player,
      targetAngle: updatedData.joystick.angle,
    }
  }

  // Update player snake
  player = updateSnake(player, dt)

  // Update AI snakes
  const allSnakes = [player, ...aiSnakes]
  aiSnakes = aiSnakes.map((snake) => {
    if (!snake.isAlive) return snake
    const updated = updateAISnake(snake, allSnakes, food)
    return updateSnake(updated, dt)
  })

  // Check player eating food
  const playerHead = player.segments[0]
  const remainingFood: typeof food = []
  let foodEaten = 0

  for (const f of food) {
    if (checkFoodCollision(playerHead, f)) {
      foodEaten += f.value
    } else {
      remainingFood.push(f)
    }
  }

  if (foodEaten > 0) {
    player = growSnake(player, Math.ceil(foodEaten))
  }
  food = remainingFood

  // Check AI eating food
  for (let i = 0; i < aiSnakes.length; i++) {
    const snake = aiSnakes[i]
    if (!snake.isAlive) continue

    const head = snake.segments[0]
    const newFood: typeof food = []
    let eaten = 0

    for (const f of food) {
      if (checkFoodCollision(head, f)) {
        eaten += f.value
      } else {
        newFood.push(f)
      }
    }

    if (eaten > 0) {
      aiSnakes[i] = growSnake(snake, Math.ceil(eaten))
    }
    food = newFood
  }

  // Check player collision with AI snakes
  for (const aiSnake of aiSnakes) {
    if (checkSnakeCollision(player, aiSnake)) {
      // Player dies
      const deathFood = createFoodFromSnake(player)
      food = [...food, ...deathFood]

      // Save high score
      const finalScore = getSnakeLength(player)
      if (finalScore > updatedData.highScore) {
        localStorage.setItem('snakeHighScore', finalScore.toString())
        updatedData.highScore = finalScore
      }

      return {
        ...updatedData,
        gameState: 'gameover',
        player: { ...player, isAlive: false },
        aiSnakes,
        food,
        score: finalScore,
        kills,
      }
    }
  }

  // Check AI collision with player (player kills AI)
  for (let i = 0; i < aiSnakes.length; i++) {
    const aiSnake = aiSnakes[i]
    if (!aiSnake.isAlive) continue

    if (checkSnakeCollision(aiSnake, player)) {
      // AI dies, player gets kill
      const deathFood = createFoodFromSnake(aiSnake)
      food = [...food, ...deathFood]
      aiSnakes[i] = { ...aiSnake, isAlive: false }
      kills++

      // Respawn AI after delay
      setTimeout(() => {
        // This will be handled in the component
      }, 3000)
    }
  }

  // Check AI collision with other AI
  for (let i = 0; i < aiSnakes.length; i++) {
    const snake1 = aiSnakes[i]
    if (!snake1.isAlive) continue

    for (let j = 0; j < aiSnakes.length; j++) {
      if (i === j) continue
      const snake2 = aiSnakes[j]
      if (!snake2.isAlive) continue

      if (checkSnakeCollision(snake1, snake2)) {
        const deathFood = createFoodFromSnake(snake1)
        food = [...food, ...deathFood]
        aiSnakes[i] = { ...snake1, isAlive: false }
        break
      }
    }
  }

  // Respawn dead AI snakes
  aiSnakes = aiSnakes.map((snake) => {
    if (!snake.isAlive && Math.random() < 0.01) {
      return respawnAISnake(snake)
    }
    return snake
  })

  // Maintain food count
  while (food.length < FOOD_COUNT) {
    food.push(createFood())
  }

  // Update camera to follow player
  const targetCameraX = player.segments[0].x
  const targetCameraY = player.segments[0].y
  updatedData.camera = {
    ...updatedData.camera,
    x: updatedData.camera.x + (targetCameraX - updatedData.camera.x) * 0.1,
    y: updatedData.camera.y + (targetCameraY - updatedData.camera.y) * 0.1,
  }

  // Calculate zoom based on snake length
  const targetZoom = Math.max(0.5, 1 - player.segments.length * 0.002)
  updatedData.camera.zoom += (targetZoom - updatedData.camera.zoom) * 0.05

  // Update leaderboard
  const leaderboard = calculateLeaderboard(player, aiSnakes)

  return {
    ...updatedData,
    player,
    aiSnakes,
    food,
    score: getSnakeLength(player),
    kills,
    leaderboard,
  }
}

// ============================================
// LEADERBOARD
// ============================================

function calculateLeaderboard(player: Snake, aiSnakes: Snake[]): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = []

  if (player.isAlive) {
    entries.push({
      id: player.id,
      name: player.name,
      length: player.segments.length,
      isPlayer: true,
    })
  }

  for (const snake of aiSnakes) {
    if (snake.isAlive) {
      entries.push({
        id: snake.id,
        name: snake.name,
        length: snake.segments.length,
        isPlayer: false,
      })
    }
  }

  // Sort by length descending
  entries.sort((a, b) => b.length - a.length)

  // Return top 5
  return entries.slice(0, 5)
}

// ============================================
// RENDERING
// ============================================

export function renderGame(
  ctx: CanvasRenderingContext2D,
  gameData: GameData,
  width: number,
  height: number
) {
  const { camera, player, aiSnakes, food } = gameData

  // Clear and fill background
  ctx.fillStyle = COLORS.background
  ctx.fillRect(0, 0, width, height)

  // Draw grid
  drawGrid(ctx, camera, width, height)

  // Draw world border
  drawWorldBorder(ctx, camera, width, height)

  // Draw food
  drawFood(ctx, food, camera, width, height)

  // Draw AI snakes
  for (const snake of aiSnakes) {
    drawSnake(ctx, snake, camera, width, height)
  }

  // Draw player snake (on top)
  if (player && player.isAlive) {
    drawSnake(ctx, player, camera, width, height)
  }

  // Draw minimap
  drawMinimap(ctx, gameData, width, height)
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  height: number
) {
  ctx.strokeStyle = COLORS.grid
  ctx.lineWidth = 1

  const gridSize = GRID_SIZE * camera.zoom
  const offsetX = (-camera.x * camera.zoom + width / 2) % gridSize
  const offsetY = (-camera.y * camera.zoom + height / 2) % gridSize

  // Vertical lines
  for (let x = offsetX; x < width; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Horizontal lines
  for (let y = offsetY; y < height; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
}

function drawWorldBorder(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  height: number
) {
  ctx.strokeStyle = COLORS.border
  ctx.lineWidth = 4 * camera.zoom

  // Convert world corners to screen coordinates
  const left = (0 - camera.x) * camera.zoom + width / 2
  const right = (WORLD_WIDTH - camera.x) * camera.zoom + width / 2
  const top = (0 - camera.y) * camera.zoom + height / 2
  const bottom = (WORLD_HEIGHT - camera.y) * camera.zoom + height / 2

  ctx.strokeRect(left, top, right - left, bottom - top)

  // Draw danger zone gradient near borders
  const gradient = ctx.createLinearGradient(left, 0, left + 100, 0)
  gradient.addColorStop(0, COLORS.border + '44')
  gradient.addColorStop(1, COLORS.border + '00')
  ctx.fillStyle = gradient
  ctx.fillRect(left, top, 100, bottom - top)
}

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  gameData: GameData,
  width: number,
  height: number
) {
  const mapSize = 120
  const mapMargin = 10
  const mapX = width - mapSize - mapMargin
  const mapY = mapMargin

  // Background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.fillRect(mapX, mapY, mapSize, mapSize)

  // Border
  ctx.strokeStyle = COLORS.border
  ctx.lineWidth = 2
  ctx.strokeRect(mapX, mapY, mapSize, mapSize)

  const scaleX = mapSize / WORLD_WIDTH
  const scaleY = mapSize / WORLD_HEIGHT

  // Draw AI snakes as dots
  for (const snake of gameData.aiSnakes) {
    if (!snake.isAlive) continue
    const head = snake.segments[0]
    const dotX = mapX + head.x * scaleX
    const dotY = mapY + head.y * scaleY

    ctx.beginPath()
    ctx.arc(dotX, dotY, 3, 0, Math.PI * 2)
    ctx.fillStyle = snake.palette.head
    ctx.fill()
  }

  // Draw player as larger dot
  if (gameData.player && gameData.player.isAlive) {
    const head = gameData.player.segments[0]
    const dotX = mapX + head.x * scaleX
    const dotY = mapY + head.y * scaleY

    ctx.beginPath()
    ctx.arc(dotX, dotY, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#4CAF50'
    ctx.fill()
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

// ============================================
// JOYSTICK
// ============================================

export function updateJoystick(
  gameData: GameData,
  active: boolean,
  baseX: number,
  baseY: number,
  currentX: number,
  currentY: number
): GameData {
  if (!active) {
    return {
      ...gameData,
      joystick: {
        ...gameData.joystick,
        active: false,
        distance: 0,
      },
    }
  }

  const dx = currentX - baseX
  const dy = currentY - baseY
  const distance = Math.sqrt(dx * dx + dy * dy)
  const angle = Math.atan2(dy, dx)

  // Clamp distance
  const maxDistance = 50
  const clampedDistance = Math.min(distance, maxDistance)
  const clampedX = baseX + Math.cos(angle) * clampedDistance
  const clampedY = baseY + Math.sin(angle) * clampedDistance

  return {
    ...gameData,
    joystick: {
      active: true,
      baseX,
      baseY,
      stickX: clampedX,
      stickY: clampedY,
      angle,
      distance: clampedDistance,
    },
  }
}

export function setPlayerBoosting(gameData: GameData, boosting: boolean): GameData {
  if (!gameData.player) return gameData

  return {
    ...gameData,
    player: {
      ...gameData.player,
      isBoosting: boosting,
    },
  }
}
