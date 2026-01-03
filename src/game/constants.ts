// Game world configuration
export const WORLD_WIDTH = 3000
export const WORLD_HEIGHT = 3000
export const GRID_SIZE = 50

// Snake configuration
export const INITIAL_SNAKE_LENGTH = 10
export const SEGMENT_RADIUS = 12
export const SEGMENT_SPACING = 8
export const BASE_SPEED = 3
export const BOOST_SPEED = 6
export const BOOST_COST = 0.5 // Length lost per frame while boosting
export const MIN_BOOST_LENGTH = 5

// Food configuration
export const FOOD_COUNT = 200
export const FOOD_RADIUS = 6
export const FOOD_VALUE = 1
export const DEATH_FOOD_VALUE = 0.5

// AI configuration
export const AI_SNAKE_COUNT = 8
export const AI_TURN_SPEED = 0.08
export const AI_VISION_RANGE = 200

// Colors
export const COLORS = {
  background: '#1a1a2e',
  grid: '#16213e',
  border: '#e94560',
  
  // Snake color palettes
  snakePalettes: [
    { head: '#4CAF50', body: '#66BB6A', pattern: '#388E3C' }, // Green
    { head: '#2196F3', body: '#64B5F6', pattern: '#1976D2' }, // Blue
    { head: '#FF5722', body: '#FF8A65', pattern: '#E64A19' }, // Orange
    { head: '#9C27B0', body: '#BA68C8', pattern: '#7B1FA2' }, // Purple
    { head: '#F44336', body: '#EF5350', pattern: '#D32F2F' }, // Red
    { head: '#00BCD4', body: '#4DD0E1', pattern: '#0097A7' }, // Cyan
    { head: '#FFEB3B', body: '#FFF176', pattern: '#FBC02D' }, // Yellow
    { head: '#E91E63', body: '#F06292', pattern: '#C2185B' }, // Pink
    { head: '#FF9800', body: '#FFB74D', pattern: '#F57C00' }, // Amber
    { head: '#607D8B', body: '#90A4AE', pattern: '#455A64' }, // Gray
  ],
  
  // Food colors
  foodColors: [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1',
  ],
} as const

// Joystick configuration
export const JOYSTICK = {
  outerRadius: 60,
  innerRadius: 25,
  maxDistance: 35,
  opacity: 0.6,
} as const

export type SnakePalette = typeof COLORS.snakePalettes[number]
