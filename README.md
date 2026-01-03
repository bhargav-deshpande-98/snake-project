# 🐍 Snake.io

A fun multiplayer-style snake game built with React, TypeScript, and Canvas. Eat food, grow longer, and avoid other snakes!

## Features

- 🎮 **Smooth snake movement** - Fluid controls with joystick or touch
- 🤖 **AI opponents** - Compete against bot snakes
- ⚡ **Boost mechanic** - Speed up to escape or attack
- 🍎 **Food & orbs** - Collect to grow longer
- 💀 **Kill or be killed** - Defeat snakes to claim their remains
- 📱 **Mobile-first** - Touch joystick controls
- 🎯 **Leaderboard** - Track top snakes

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **HTML5 Canvas** - Game rendering

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Controls

| Input | Action |
|-------|--------|
| Joystick / Touch drag | Steer snake |
| Hold screen / Space | Boost (uses length) |

## Project Structure

```
src/
├── components/     # React UI components
│   └── ui/        # Reusable UI components
├── game/          # Game engine & logic
│   ├── constants.ts
│   ├── types.ts
│   ├── Snake.ts
│   ├── Food.ts
│   ├── AISnake.ts
│   └── GameEngine.ts
├── hooks/         # Custom React hooks
├── lib/           # Utilities
├── pages/         # Page components
├── App.tsx
└── main.tsx
```

## Game Mechanics

- **Growing**: Eat food orbs to increase your length
- **Boosting**: Hold to move faster, but you lose length over time
- **Killing**: If another snake runs into your body, they die and drop food
- **Death**: Running into another snake's body kills you

## License

MIT
