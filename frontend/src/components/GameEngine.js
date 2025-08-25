class GameEngine {
  constructor(canvas, updateGameState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.updateGameState = updateGameState;
    
    // Game state
    this.gameState = {
      score: 0,
      lives: 3,
      level: 1,
      isPaused: false,
      gameOver: false
    };
    
    // Input handling
    this.keys = {};
    
    // Game objects
    this.player = null;
    this.enemies = [];
    this.platforms = [];
    this.coins = [];
    this.powerups = [];
    
    // Game settings
    this.gravity = 0.8;
    this.friction = 0.8;
    
    // Animation
    this.animationId = null;
    this.lastTime = 0;
    
    this.init();
  }

  init() {
    this.setupPlayer();
    this.setupLevel();
    this.updateUI();
  }

  setupPlayer() {
    this.player = {
      x: 50,
      y: 400,
      width: 32,
      height: 48,
      vx: 0,
      vy: 0,
      onGround: false,
      direction: 1, // 1 for right, -1 for left
      isJumping: false,
      canJump: true,
      speed: 5,
      jumpPower: 15,
      color: '#ff4444',
      animFrame: 0,
      animTimer: 0
    };
  }

  setupLevel() {
    // Clear existing objects
    this.enemies = [];
    this.platforms = [];
    this.coins = [];
    this.powerups = [];

    // Create platforms
    this.platforms = [
      { x: 0, y: 550, width: 800, height: 50, color: '#8B4513' }, // Ground
      { x: 200, y: 450, width: 150, height: 20, color: '#228B22' },
      { x: 400, y: 350, width: 100, height: 20, color: '#228B22' },
      { x: 600, y: 250, width: 120, height: 20, color: '#228B22' },
      { x: 100, y: 200, width: 80, height: 20, color: '#228B22' }
    ];

    // Create enemies
    this.enemies = [
      { x: 250, y: 420, width: 24, height: 24, vx: 1, color: '#ff6600', type: 'goomba', alive: true },
      { x: 450, y: 320, width: 24, height: 24, vx: -1, color: '#ff6600', type: 'goomba', alive: true },
      { x: 650, y: 220, width: 24, height: 24, vx: 1, color: '#ff6600', type: 'goomba', alive: true }
    ];

    // Create coins
    this.coins = [
      { x: 230, y: 400, width: 16, height: 16, collected: false, value: 100 },
      { x: 430, y: 300, width: 16, height: 16, collected: false, value: 100 },
      { x: 630, y: 200, width: 16, height: 16, collected: false, value: 100 },
      { x: 130, y: 150, width: 16, height: 16, collected: false, value: 100 }
    ];
  }

  handleInput(key, pressed) {
    this.keys[key] = pressed;
    
    if (pressed) {
      switch(key.toLowerCase()) {
        case 'p':
          this.togglePause();
          break;
      }
    }
  }

  togglePause() {
    this.gameState.isPaused = !this.gameState.isPaused;
    this.updateUI();
  }

  update(deltaTime) {
    if (this.gameState.isPaused || this.gameState.gameOver) return;

    this.updatePlayer(deltaTime);
    this.updateEnemies(deltaTime);
    this.updateCoins(deltaTime);
    this.checkCollisions();
    this.updateCamera();
  }

  updatePlayer(deltaTime) {
    // Handle input
    if (this.keys['ArrowLeft'] || this.keys['a']) {
      this.player.vx = -this.player.speed;
      this.player.direction = -1;
    } else if (this.keys['ArrowRight'] || this.keys['d']) {
      this.player.vx = this.player.speed;
      this.player.direction = 1;
    } else {
      this.player.vx *= this.friction;
    }

    if ((this.keys[' '] || this.keys['ArrowUp'] || this.keys['w']) && this.player.onGround && this.player.canJump) {
      this.player.vy = -this.player.jumpPower;
      this.player.onGround = false;
      this.player.isJumping = true;
      this.player.canJump = false;
    }

    if (!this.keys[' '] && !this.keys['ArrowUp'] && !this.keys['w']) {
      this.player.canJump = true;
    }

    // Apply physics
    this.player.vy += this.gravity;
    this.player.x += this.player.vx;
    this.player.y += this.player.vy;

    // Boundary checking
    if (this.player.x < 0) this.player.x = 0;
    if (this.player.x + this.player.width > this.canvas.width) {
      this.player.x = this.canvas.width - this.player.width;
    }

    // Check if player fell off the screen
    if (this.player.y > this.canvas.height) {
      this.loseLife();
    }

    // Update animation
    this.player.animTimer += deltaTime;
    if (Math.abs(this.player.vx) > 0.1 && this.player.animTimer > 150) {
      this.player.animFrame = (this.player.animFrame + 1) % 4;
      this.player.animTimer = 0;
    }
  }

  updateEnemies(deltaTime) {
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;

      enemy.x += enemy.vx;

      // Check platform boundaries for enemies
      let onPlatform = false;
      this.platforms.forEach(platform => {
        if (enemy.x + enemy.width > platform.x && 
            enemy.x < platform.x + platform.width &&
            enemy.y + enemy.height >= platform.y &&
            enemy.y + enemy.height <= platform.y + platform.height + 10) {
          
          if (enemy.x <= platform.x || enemy.x + enemy.width >= platform.x + platform.width) {
            enemy.vx *= -1;
          }
          onPlatform = true;
        }
      });

      // Reverse direction at platform edges
      if (!onPlatform) {
        enemy.vx *= -1;
      }
    });
  }

  updateCoins(deltaTime) {
    // Simple coin animation
    this.coins.forEach(coin => {
      if (!coin.collected) {
        coin.animTimer = (coin.animTimer || 0) + deltaTime;
      }
    });
  }

  checkCollisions() {
    // Platform collisions
    this.player.onGround = false;
    this.platforms.forEach(platform => {
      if (this.isColliding(this.player, platform)) {
        // Landing on top
        if (this.player.vy > 0 && this.player.y < platform.y) {
          this.player.y = platform.y - this.player.height;
          this.player.vy = 0;
          this.player.onGround = true;
          this.player.isJumping = false;
        }
      }
    });

    // Enemy collisions
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;
      
      if (this.isColliding(this.player, enemy)) {
        // Check if player is jumping on enemy
        if (this.player.vy > 0 && this.player.y < enemy.y) {
          enemy.alive = false;
          this.player.vy = -8; // Bounce
          this.gameState.score += 200;
        } else {
          // Player got hit
          this.loseLife();
        }
      }
    });

    // Coin collisions
    this.coins.forEach(coin => {
      if (!coin.collected && this.isColliding(this.player, coin)) {
        coin.collected = true;
        this.gameState.score += coin.value;
      }
    });
  }

  isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }

  loseLife() {
    this.gameState.lives--;
    if (this.gameState.lives <= 0) {
      this.gameState.gameOver = true;
    } else {
      // Reset player position
      this.player.x = 50;
      this.player.y = 400;
      this.player.vx = 0;
      this.player.vy = 0;
    }
    this.updateUI();
  }

  updateCamera() {
    // Simple camera following - could be expanded
  }

  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw background
    this.drawBackground();
    
    // Draw platforms
    this.drawPlatforms();
    
    // Draw coins
    this.drawCoins();
    
    // Draw enemies
    this.drawEnemies();
    
    // Draw player
    this.drawPlayer();
  }

  drawBackground() {
    // Simple sky gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#98FB98');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw simple clouds
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    this.drawCloud(100, 50, 40);
    this.drawCloud(300, 80, 35);
    this.drawCloud(500, 40, 45);
  }

  drawCloud(x, y, size) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    this.ctx.arc(x + size * 0.3, y, size * 0.6, 0, Math.PI * 2);
    this.ctx.arc(x + size * 0.6, y, size * 0.4, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawPlatforms() {
    this.platforms.forEach(platform => {
      this.ctx.fillStyle = platform.color;
      this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      
      // Add platform texture
      this.ctx.strokeStyle = '#654321';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
  }

  drawPlayer() {
    this.ctx.save();
    
    // Character body (red shirt)
    this.ctx.fillStyle = '#ff4444';
    this.ctx.fillRect(this.player.x + 8, this.player.y + 16, 16, 20);
    
    // Head (skin tone)
    this.ctx.fillStyle = '#ffdbac';
    this.ctx.fillRect(this.player.x + 10, this.player.y, 12, 16);
    
    // Hat (blue)
    this.ctx.fillStyle = '#4444ff';
    this.ctx.fillRect(this.player.x + 8, this.player.y, 16, 8);
    
    // Pants (blue)
    this.ctx.fillStyle = '#2222aa';
    this.ctx.fillRect(this.player.x + 8, this.player.y + 36, 16, 12);
    
    // Single leg (representing one-legged character)
    this.ctx.fillStyle = '#ffdbac';
    if (this.player.direction === 1) {
      this.ctx.fillRect(this.player.x + 12, this.player.y + 40, 8, 8); // Right leg only
    } else {
      this.ctx.fillRect(this.player.x + 12, this.player.y + 40, 8, 8); // Centered leg
    }
    
    // Eyes
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(this.player.x + 12, this.player.y + 6, 2, 2);
    this.ctx.fillRect(this.player.x + 18, this.player.y + 6, 2, 2);
    
    this.ctx.restore();
  }

  drawEnemies() {
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;
      
      this.ctx.fillStyle = enemy.color;
      this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Simple enemy face
      this.ctx.fillStyle = '#000';
      this.ctx.fillRect(enemy.x + 4, enemy.y + 6, 2, 2);
      this.ctx.fillRect(enemy.x + 18, enemy.y + 6, 2, 2);
      this.ctx.fillRect(enemy.x + 8, enemy.y + 12, 8, 2);
    });
  }

  drawCoins() {
    this.coins.forEach(coin => {
      if (coin.collected) return;
      
      this.ctx.fillStyle = '#ffd700';
      this.ctx.beginPath();
      this.ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, coin.width/2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Coin shine effect
      this.ctx.fillStyle = '#ffff88';
      this.ctx.beginPath();
      this.ctx.arc(coin.x + coin.width/2 - 2, coin.y + coin.height/2 - 2, 2, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  updateUI() {
    this.updateGameState(this.gameState);
  }

  start() {
    const gameLoop = (timestamp) => {
      const deltaTime = timestamp - this.lastTime;
      this.lastTime = timestamp;

      this.update(deltaTime);
      this.render();

      if (!this.gameState.gameOver) {
        this.animationId = requestAnimationFrame(gameLoop);
      }
    };

    this.animationId = requestAnimationFrame(gameLoop);
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  restart() {
    this.gameState = {
      score: 0,
      lives: 3,
      level: 1,
      isPaused: false,
      gameOver: false
    };
    
    this.init();
    this.start();
  }
}

export default GameEngine;