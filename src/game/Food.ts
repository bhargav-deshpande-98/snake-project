import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  FOOD_RADIUS,
  FOOD_VALUE,
  DEATH_FOOD_VALUE,
  COLORS,
  SEGMENT_RADIUS,
} from './constants'
import type { Food, Snake, Segment } from './types'

let foodIdCounter = 0

export function createFood(x?: number, y?: number, value?: number): Food {
  return {
    id: `food_${foodIdCounter++}`,
    x: x ?? Math.random() * WORLD_WIDTH,
    y: y ?? Math.random() * WORLD_HEIGHT,
    radius: FOOD_RADIUS + (value ? value * 2 : 0),
    color: COLORS.foodColors[Math.floor(Math.random() * COLORS.foodColors.length)],
    value: value ?? FOOD_VALUE,
  }
}

export function createFoodFromSnake(snake: Snake): Food[] {
  const foods: Food[] = []

  // Create food from snake segments
  for (let i = 0; i < snake.segments.length; i += 2) {
    const segment = snake.segments[i]
    // Add some randomness to position
    const offsetX = (Math.random() - 0.5) * 30
    const offsetY = (Math.random() - 0.5) * 30

    foods.push(
      createFood(
        segment.x + offsetX,
        segment.y + offsetY,
        DEATH_FOOD_VALUE
      )
    )
  }

  return foods
}

export function spawnInitialFood(count: number): Food[] {
  const foods: Food[] = []
  for (let i = 0; i < count; i++) {
    foods.push(createFood())
  }
  return foods
}

export function drawFood(
  ctx: CanvasRenderingContext2D,
  food: Food[],
  camera: { x: number; y: number; zoom: number },
  canvasWidth: number,
  canvasHeight: number
) {
  const time = Date.now() / 1000

  for (const f of food) {
    // Convert world position to screen position
    const screenX = (f.x - camera.x) * camera.zoom + canvasWidth / 2
    const screenY = (f.y - camera.y) * camera.zoom + canvasHeight / 2

    // Skip if off screen (with margin)
    if (
      screenX < -20 ||
      screenX > canvasWidth + 20 ||
      screenY < -20 ||
      screenY > canvasHeight + 20
    ) {
      continue
    }

    // Pulsing animation
    const pulse = 1 + Math.sin(time * 3 + f.x * 0.1) * 0.15
    const radius = f.radius * camera.zoom * pulse

    // Glow effect
    const gradient = ctx.createRadialGradient(
      screenX, screenY, 0,
      screenX, screenY, radius * 2
    )
    gradient.addColorStop(0, f.color)
    gradient.addColorStop(0.5, f.color + '88')
    gradient.addColorStop(1, f.color + '00')

    ctx.beginPath()
    ctx.arc(screenX, screenY, radius * 2, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    // Core
    ctx.beginPath()
    ctx.arc(screenX, screenY, radius, 0, Math.PI * 2)
    ctx.fillStyle = f.color
    ctx.fill()

    // Shine
    ctx.beginPath()
    ctx.arc(screenX - radius * 0.3, screenY - radius * 0.3, radius * 0.3, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fill()
  }
}

export function checkFoodCollision(head: Segment, food: Food): boolean {
  const dx = head.x - food.x
  const dy = head.y - food.y
  const distance = Math.sqrt(dx * dx + dy * dy)
  return distance < SEGMENT_RADIUS + food.radius
}
