// Mock data for Patita Bros game
export const mockGameData = {
  // High scores
  highScores: [
    { name: "PATITA", score: 50000, level: 8 },
    { name: "MARIO", score: 35000, level: 6 },
    { name: "LUIGI", score: 28000, level: 5 },
    { name: "PEACH", score: 22000, level: 4 },
    { name: "TOAD", score: 15000, level: 3 }
  ],

  // Level data
  levels: [
    {
      id: 1,
      name: "Grassland",
      background: "grass",
      platforms: [
        { x: 0, y: 550, width: 800, height: 50, type: "ground" },
        { x: 200, y: 450, width: 150, height: 20, type: "platform" },
        { x: 400, y: 350, width: 100, height: 20, type: "platform" }
      ],
      enemies: [
        { type: "goomba", x: 250, y: 420, patrolRange: 100 },
        { type: "goomba", x: 450, y: 320, patrolRange: 80 }
      ],
      coins: [
        { x: 230, y: 400, value: 100 },
        { x: 430, y: 300, value: 100 }
      ],
      powerups: [
        { type: "mushroom", x: 350, y: 300 }
      ]
    },
    {
      id: 2,
      name: "Desert",
      background: "desert",
      platforms: [
        { x: 0, y: 550, width: 800, height: 50, type: "ground" },
        { x: 150, y: 400, width: 100, height: 20, type: "platform" },
        { x: 350, y: 300, width: 120, height: 20, type: "platform" },
        { x: 550, y: 200, width: 80, height: 20, type: "platform" }
      ],
      enemies: [
        { type: "goomba", x: 180, y: 370, patrolRange: 60 },
        { type: "koopa", x: 380, y: 270, patrolRange: 90 },
        { type: "goomba", x: 570, y: 170, patrolRange: 50 }
      ],
      coins: [
        { x: 170, y: 350, value: 100 },
        { x: 380, y: 250, value: 100 },
        { x: 570, y: 150, value: 100 }
      ]
    }
  ],

  // Enemy types
  enemyTypes: {
    goomba: {
      width: 24,
      height: 24,
      speed: 1,
      points: 200,
      color: "#8B4513"
    },
    koopa: {
      width: 28,
      height: 32,
      speed: 1.5,
      points: 400,
      color: "#228B22"
    }
  },

  // Powerup types
  powerupTypes: {
    mushroom: {
      width: 16,
      height: 16,
      effect: "grow",
      points: 1000,
      color: "#FF6B6B"
    },
    fireFlower: {
      width: 16,
      height: 16,
      effect: "fire",
      points: 1000,
      color: "#FF4757"
    },
    star: {
      width: 16,
      height: 16,
      effect: "invincible",
      points: 1000,
      color: "#FFD700"
    }
  },

  // Game settings
  gameSettings: {
    playerSpeed: 5,
    jumpPower: 15,
    gravity: 0.8,
    friction: 0.8,
    maxLives: 5,
    pointsPerCoin: 100,
    pointsPerLife: 10000
  },

  // Character animations
  characterAnimations: {
    idle: { frames: 1, duration: 1000 },
    walking: { frames: 4, duration: 150 },
    jumping: { frames: 1, duration: 500 },
    dying: { frames: 1, duration: 1000 }
  },

  // Sound effects (mock data for future implementation)
  soundEffects: [
    { name: "jump", file: "jump.wav" },
    { name: "coin", file: "coin.wav" },
    { name: "enemy_defeat", file: "enemy_defeat.wav" },
    { name: "powerup", file: "powerup.wav" },
    { name: "life_lost", file: "life_lost.wav" },
    { name: "game_over", file: "game_over.wav" }
  ]
};