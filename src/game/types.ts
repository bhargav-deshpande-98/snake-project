import type { SnakePalette } from './constants'

export type GameState = 'start' | 'playing' | 'gameover'

export interface Vector2 {
  x: number
  y: number
}

export interface Segment {
  x: number
  y: number
}

export interface Snake {
  id: string
  segments: Segment[]
  angle: number
  targetAngle: number
  speed: number
  isBoosting: boolean
  isPlayer: boolean
  palette: SnakePalette
  name: string
  isAlive: boolean
}

export interface Food {
  id: string
  x: number
  y: number
  radius: number
  color: string
  value: number
}

export interface Camera {
  x: number
  y: number
  zoom: number
}

export interface JoystickState {
  active: boolean
  baseX: number
  baseY: number
  stickX: number
  stickY: number
  angle: number
  distance: number
}

export interface GameData {
  gameState: GameState
  player: Snake | null
  aiSnakes: Snake[]
  food: Food[]
  camera: Camera
  joystick: JoystickState
  score: number
  highScore: number
  kills: number
  leaderboard: LeaderboardEntry[]
}

export interface LeaderboardEntry {
  id: string
  name: string
  length: number
  isPlayer: boolean
}

export interface TouchInfo {
  identifier: number
  startX: number
  startY: number
}
