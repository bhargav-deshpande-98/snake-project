import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  AI_TURN_SPEED,
  AI_VISION_RANGE,
  SEGMENT_RADIUS,
} from './constants'
import type { Snake, Food } from './types'
import { createSnake } from './Snake'

const AI_NAMES = [
  'Slither', 'Viper', 'Python', 'Cobra', 'Mamba',
  'Anaconda', 'Boa', 'Rattler', 'Serpent', 'Naga',
  'Snek', 'Danger Noodle', 'Nope Rope', 'Wiggle Worm',
  'SssSam', 'Hissy', 'Scales', 'Fangs', 'Venom', 'Zigzag',
]

export function createAISnake(): Snake {
  const x = Math.random() * WORLD_WIDTH
  const y = Math.random() * WORLD_HEIGHT
  const name = AI_NAMES[Math.floor(Math.random() * AI_NAMES.length)]

  return createSnake(x, y, false, name)
}

export function updateAISnake(
  snake: Snake,
  allSnakes: Snake[],
  food: Food[]
): Snake {
  if (!snake.isAlive) return snake

  const head = snake.segments[0]
  let targetAngle = snake.angle
  let shouldBoost = false

  // Find nearest food
  let nearestFood: Food | null = null
  let nearestFoodDist = Infinity

  for (const f of food) {
    const dx = f.x - head.x
    const dy = f.y - head.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < nearestFoodDist && dist < AI_VISION_RANGE * 2) {
      nearestFoodDist = dist
      nearestFood = f
    }
  }

  // Find nearest threat (other snake heads coming toward us)
  let nearestThreat: { x: number; y: number; dist: number } | null = null

  for (const other of allSnakes) {
    if (other.id === snake.id || !other.isAlive) continue

    // Check if their head is near us
    const otherHead = other.segments[0]
    const dx = otherHead.x - head.x
    const dy = otherHead.y - head.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < AI_VISION_RANGE) {
      if (!nearestThreat || dist < nearestThreat.dist) {
        nearestThreat = { x: otherHead.x, y: otherHead.y, dist }
      }
    }

    // Check if we're about to hit their body
    for (let i = 1; i < other.segments.length; i++) {
      const seg = other.segments[i]
      const segDx = seg.x - head.x
      const segDy = seg.y - head.y
      const segDist = Math.sqrt(segDx * segDx + segDy * segDy)

      if (segDist < AI_VISION_RANGE * 0.5) {
        if (!nearestThreat || segDist < nearestThreat.dist) {
          nearestThreat = { x: seg.x, y: seg.y, dist: segDist }
        }
      }
    }
  }

  // Decision making
  if (nearestThreat && nearestThreat.dist < AI_VISION_RANGE * 0.5) {
    // Avoid threat - turn away
    const threatAngle = Math.atan2(
      nearestThreat.y - head.y,
      nearestThreat.x - head.x
    )
    targetAngle = threatAngle + Math.PI // Turn opposite direction

    // Boost to escape if very close
    if (nearestThreat.dist < AI_VISION_RANGE * 0.3) {
      shouldBoost = true
    }
  } else if (nearestFood) {
    // Go toward food
    targetAngle = Math.atan2(
      nearestFood.y - head.y,
      nearestFood.x - head.x
    )
  } else {
    // Wander randomly
    if (Math.random() < 0.02) {
      targetAngle = snake.angle + (Math.random() - 0.5) * Math.PI * 0.5
    }
  }

  // Avoid world boundaries
  const margin = 200
  if (head.x < margin) {
    targetAngle = 0 // Go right
  } else if (head.x > WORLD_WIDTH - margin) {
    targetAngle = Math.PI // Go left
  }
  if (head.y < margin) {
    targetAngle = Math.PI / 2 // Go down
  } else if (head.y > WORLD_HEIGHT - margin) {
    targetAngle = -Math.PI / 2 // Go up
  }

  // Occasionally boost toward food
  if (nearestFood && nearestFoodDist < 100 && Math.random() < 0.1) {
    shouldBoost = true
  }

  return {
    ...snake,
    targetAngle,
    isBoosting: shouldBoost && snake.segments.length > 15,
  }
}

export function respawnAISnake(snake: Snake): Snake {
  const x = Math.random() * WORLD_WIDTH
  const y = Math.random() * WORLD_HEIGHT

  return {
    ...createSnake(x, y, false, snake.name, snake.palette),
    id: snake.id, // Keep the same ID
  }
}
