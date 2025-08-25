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
    this.projectiles = [];
    
    // Game settings
    this.gravity = 0.8;
    this.friction = 0.8;
    
    // Animation
    this.animationId = null;
    this.lastTime = 0;
    
    // Level data
    this.currentLevel = 1;
    this.levelData = this.getLevelData();
    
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
      animTimer: 0,
      powerState: 'normal', // normal, super, fire
      invulnerable: false,
      invulnerabilityTimer: 0,
      carryingObject: null,
      health: 1
    };
  }

  getLevelData() {
    const levels = {
      1: {
        name: "Grassy Hills",
        backgroundColor: ['#87CEEB', '#98FB98'],
        platforms: [
          { x: 0, y: 550, width: 800, height: 50, type: 'ground' },
          { x: 200, y: 450, width: 150, height: 20, type: 'platform' },
          { x: 400, y: 350, width: 100, height: 20, type: 'platform' },
          { x: 600, y: 250, width: 120, height: 20, type: 'platform' },
          { x: 100, y: 200, width: 80, height: 20, type: 'platform' }
        ],
        enemies: [
          { type: 'goomba', x: 250, y: 420, patrolRange: 100 },
          { type: 'goomba', x: 450, y: 320, patrolRange: 80 },
          { type: 'koopa', x: 650, y: 220, patrolRange: 60 }
        ],
        coins: [
          { x: 230, y: 400, value: 100 },
          { x: 430, y: 300, value: 100 },
          { x: 630, y: 200, value: 100 },
          { x: 130, y: 150, value: 100 },
          { x: 500, y: 300, value: 200 }
        ],
        powerups: [
          { type: 'mushroom', x: 350, y: 300 }
        ]
      },
      2: {
        name: "Desert Oasis",
        backgroundColor: ['#FFE4B5', '#F0E68C'],
        platforms: [
          { x: 0, y: 550, width: 800, height: 50, type: 'ground' },
          { x: 150, y: 400, width: 100, height: 20, type: 'platform' },
          { x: 350, y: 300, width: 120, height: 20, type: 'platform' },
          { x: 550, y: 200, width: 80, height: 20, type: 'platform' },
          { x: 50, y: 150, width: 60, height: 20, type: 'platform' }
        ],
        enemies: [
          { type: 'goomba', x: 180, y: 370, patrolRange: 60 },
          { type: 'koopa', x: 380, y: 270, patrolRange: 90 },
          { type: 'goomba', x: 570, y: 170, patrolRange: 50 },
          { type: 'piranha', x: 300, y: 520, patrolRange: 0 }
        ],
        coins: [
          { x: 170, y: 350, value: 100 },
          { x: 380, y: 250, value: 100 },
          { x: 570, y: 150, value: 100 },
          { x: 70, y: 100, value: 200 },
          { x: 400, y: 450, value: 100 }
        ],
        powerups: [
          { type: 'fireFlower', x: 400, y: 250 }
        ]
      }
    };
    return levels[this.currentLevel] || levels[1];
  }

  setupLevel() {
    const level = this.getLevelData();
    
    // Clear existing objects
    this.enemies = [];
    this.platforms = [];
    this.coins = [];
    this.powerups = [];
    this.projectiles = [];

    // Create platforms
    this.platforms = level.platforms.map(p => ({
      x: p.x,
      y: p.y,
      width: p.width,
      height: p.height,
      color: p.type === 'ground' ? '#8B4513' : '#228B22',
      type: p.type
    }));

    // Create enemies
    this.enemies = level.enemies.map(e => ({
      x: e.x,
      y: e.y,
      width: e.type === 'koopa' ? 28 : 24,
      height: e.type === 'koopa' ? 32 : 24,
      vx: e.type === 'piranha' ? 0 : (Math.random() > 0.5 ? 1 : -1),
      vy: 0,
      color: e.type === 'koopa' ? '#228B22' : e.type === 'piranha' ? '#8B0000' : '#ff6600',
      type: e.type,
      alive: true,
      patrolRange: e.patrolRange,
      originalX: e.x,
      animFrame: 0,
      animTimer: 0
    }));

    // Create coins
    this.coins = level.coins.map(c => ({
      x: c.x,
      y: c.y,
      width: 16,
      height: 16,
      collected: false,
      value: c.value,
      animTimer: 0
    }));

    // Create powerups
    this.powerups = level.powerups.map(p => ({
      x: p.x,
      y: p.y,
      width: 16,
      height: 16,
      type: p.type,
      collected: false,
      vx: 1,
      vy: 0,
      animTimer: 0
    }));
  }

  handleInput(key, pressed) {
    this.keys[key] = pressed;
    
    if (pressed) {
      switch(key.toLowerCase()) {
        case 'p':
          this.togglePause();
          break;
        case 'x':
        case 'z':
          this.throwFireball();
          break;
        case 'c':
          this.pickupOrThrow();
          break;
      }
    }
  }

  throwFireball() {
    if (this.player.powerState === 'fire' && this.projectiles.length < 2) {
      this.projectiles.push({
        x: this.player.x + (this.player.direction === 1 ? this.player.width : 0),
        y: this.player.y + 10,
        width: 8,
        height: 8,
        vx: this.player.direction * 8,
        vy: -2,
        type: 'fireball',
        bounces: 0,
        maxBounces: 3
      });
    }
  }

  pickupOrThrow() {
    if (this.player.carryingObject) {
      // Throw the object
      this.projectiles.push({
        x: this.player.x + (this.player.direction === 1 ? this.player.width : 0),
        y: this.player.y,
        width: this.player.carryingObject.width,
        height: this.player.carryingObject.height,
        vx: this.player.direction * 6,
        vy: -5,
        type: 'thrown_enemy',
        enemy: this.player.carryingObject
      });
      this.player.carryingObject = null;
    } else {
      // Try to pick up nearby stunned enemy
      this.enemies.forEach(enemy => {
        if (enemy.stunned && 
            Math.abs(this.player.x - enemy.x) < 40 && 
            Math.abs(this.player.y - enemy.y) < 40) {
          this.player.carryingObject = enemy;
          enemy.carried = true;
        }
      });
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
    this.updatePowerups(deltaTime);
    this.updateProjectiles(deltaTime);
    this.checkCollisions();
    this.checkLevelCompletion();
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

    // Update carried object position
    if (this.player.carryingObject) {
      this.player.carryingObject.x = this.player.x + (this.player.direction === 1 ? this.player.width : -this.player.carryingObject.width);
      this.player.carryingObject.y = this.player.y - this.player.carryingObject.height;
    }

    // Handle invulnerability
    if (this.player.invulnerable) {
      this.player.invulnerabilityTimer -= deltaTime;
      if (this.player.invulnerabilityTimer <= 0) {
        this.player.invulnerable = false;
      }
    }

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
      if (!enemy.alive || enemy.carried) return;

      enemy.animTimer += deltaTime;
      if (enemy.animTimer > 300) {
        enemy.animFrame = (enemy.animFrame + 1) % 2;
        enemy.animTimer = 0;
      }

      if (enemy.stunned) {
        enemy.stunnedTimer -= deltaTime;
        if (enemy.stunnedTimer <= 0) {
          enemy.stunned = false;
        }
        return;
      }

      switch (enemy.type) {
        case 'goomba':
        case 'koopa':
          enemy.x += enemy.vx;
          
          // Check patrol boundaries
          if (Math.abs(enemy.x - enemy.originalX) > enemy.patrolRange) {
            enemy.vx *= -1;
          }
          
          // Check platform boundaries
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
          
          if (!onPlatform && enemy.patrolRange > 0) {
            enemy.vx *= -1;
          }
          break;
          
        case 'piranha':
          // Piranha plant oscillates up and down
          enemy.y = enemy.originalY || enemy.y;
          if (!enemy.originalY) enemy.originalY = enemy.y;
          enemy.y += Math.sin(Date.now() * 0.005) * 2;
          break;
      }
    });
  }

  updateCoins(deltaTime) {
    this.coins.forEach(coin => {
      if (!coin.collected) {
        coin.animTimer += deltaTime;
      }
    });
  }

  updatePowerups(deltaTime) {
    this.powerups.forEach(powerup => {
      if (powerup.collected) return;
      
      powerup.animTimer += deltaTime;
      powerup.x += powerup.vx;
      
      // Simple physics for powerups
      powerup.vy += this.gravity * 0.3;
      powerup.y += powerup.vy;
      
      // Platform collision for powerups
      this.platforms.forEach(platform => {
        if (this.isColliding(powerup, platform)) {
          if (powerup.vy > 0) {
            powerup.y = platform.y - powerup.height;
            powerup.vy = 0;
          }
        }
      });
      
      // Reverse direction at boundaries
      if (powerup.x <= 0 || powerup.x + powerup.width >= this.canvas.width) {
        powerup.vx *= -1;
      }
    });
  }

  updateProjectiles(deltaTime) {
    this.projectiles = this.projectiles.filter(projectile => {
      projectile.x += projectile.vx;
      projectile.y += projectile.vy;
      
      if (projectile.type === 'fireball') {
        projectile.vy += this.gravity * 0.5;
        
        // Bounce on platforms
        this.platforms.forEach(platform => {
          if (this.isColliding(projectile, platform) && projectile.vy > 0) {
            projectile.vy = -Math.abs(projectile.vy) * 0.7;
            projectile.bounces++;
          }
        });
        
        // Check enemy collision
        this.enemies.forEach(enemy => {
          if (enemy.alive && this.isColliding(projectile, enemy)) {
            enemy.alive = false;
            this.gameState.score += 200;
            return false; // Remove projectile
          }
        });
        
        return projectile.bounces < projectile.maxBounces && 
               projectile.x > -50 && projectile.x < this.canvas.width + 50;
      }
      
      if (projectile.type === 'thrown_enemy') {
        projectile.vy += this.gravity;
        
        // Check collision with other enemies
        this.enemies.forEach(enemy => {
          if (enemy !== projectile.enemy && enemy.alive && this.isColliding(projectile, enemy)) {
            enemy.alive = false;
            this.gameState.score += 400;
          }
        });
        
        return projectile.x > -100 && projectile.x < this.canvas.width + 100;
      }
      
      return true;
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
    if (!this.player.invulnerable) {
      this.enemies.forEach(enemy => {
        if (!enemy.alive || enemy.carried) return;
        
        if (this.isColliding(this.player, enemy)) {
          // Check if player is jumping on enemy
          if (this.player.vy > 0 && this.player.y < enemy.y - 5) {
            if (enemy.type === 'koopa' && !enemy.stunned) {
              enemy.stunned = true;
              enemy.stunnedTimer = 3000; // 3 seconds
              this.gameState.score += 200;
            } else {
              enemy.alive = false;
              this.gameState.score += 200;
            }
            this.player.vy = -8; // Bounce
          } else {
            // Player got hit
            this.playerHit();
          }
        }
      });
    }

    // Coin collisions
    this.coins.forEach(coin => {
      if (!coin.collected && this.isColliding(this.player, coin)) {
        coin.collected = true;
        this.gameState.score += coin.value;
      }
    });

    // Powerup collisions
    this.powerups.forEach(powerup => {
      if (!powerup.collected && this.isColliding(this.player, powerup)) {
        powerup.collected = true;
        this.applyPowerup(powerup.type);
      }
    });
  }

  applyPowerup(type) {
    switch (type) {
      case 'mushroom':
        if (this.player.powerState === 'normal') {
          this.player.powerState = 'super';
          this.player.height = 64;
          this.player.health = 2;
        }
        this.gameState.score += 1000;
        break;
      case 'fireFlower':
        this.player.powerState = 'fire';
        this.player.height = 64;
        this.player.health = 2;
        this.gameState.score += 1000;
        break;
    }
  }

  playerHit() {
    if (this.player.powerState !== 'normal') {
      // Power down
      this.player.powerState = 'normal';
      this.player.height = 48;
      this.player.health = 1;
      this.player.invulnerable = true;
      this.player.invulnerabilityTimer = 2000;
    } else {
      // Lose life
      this.loseLife();
    }
  }

  checkLevelCompletion() {
    // Check if all enemies are defeated and coins collected
    const enemiesAlive = this.enemies.filter(e => e.alive).length;
    const coinsLeft = this.coins.filter(c => !c.collected).length;
    
    if (enemiesAlive === 0 && coinsLeft === 0) {
      this.nextLevel();
    }
  }

  nextLevel() {
    this.currentLevel++;
    this.gameState.level = this.currentLevel;
    
    if (this.currentLevel > 2) {
      // Game completed
      this.gameState.score += 5000; // Bonus for completing game
      this.gameState.gameOver = true;
    } else {
      this.levelData = this.getLevelData();
      this.setupLevel();
      
      // Reset player position
      this.player.x = 50;
      this.player.y = 400;
      this.player.vx = 0;
      this.player.vy = 0;
      
      // Level completion bonus
      this.gameState.score += 2000;
    }
    
    this.updateUI();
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
      // Reset player position and state
      this.player.x = 50;
      this.player.y = 400;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.powerState = 'normal';
      this.player.height = 48;
      this.player.health = 1;
      this.player.invulnerable = true;
      this.player.invulnerabilityTimer = 3000;
    }
    this.updateUI();
  }

  updateCamera() {
    // Simple camera following - could be expanded for scrolling levels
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
    
    // Draw powerups
    this.drawPowerups();
    
    // Draw enemies
    this.drawEnemies();
    
    // Draw projectiles
    this.drawProjectiles();
    
    // Draw player
    this.drawPlayer();
    
    // Draw level info
    this.drawLevelInfo();
  }

  drawBackground() {
    const level = this.getLevelData();
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, level.backgroundColor[0]);
    gradient.addColorStop(1, level.backgroundColor[1]);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw clouds
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    this.drawCloud(100, 50, 40);
    this.drawCloud(300, 80, 35);
    this.drawCloud(500, 40, 45);
    this.drawCloud(650, 70, 30);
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
      this.ctx.strokeStyle = platform.type === 'ground' ? '#654321' : '#006400';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
      
      // Add grass texture on top of platforms
      if (platform.type === 'platform') {
        this.ctx.fillStyle = '#32CD32';
        this.ctx.fillRect(platform.x, platform.y - 4, platform.width, 4);
      }
    });
  }

  drawPlayer() {
    this.ctx.save();
    
    // Flicker effect when invulnerable
    if (this.player.invulnerable && Math.floor(Date.now() / 100) % 2) {
      this.ctx.globalAlpha = 0.5;
    }
    
    const x = this.player.x;
    const y = this.player.y;
    
    // Character body (shirt color based on power state)
    let shirtColor = '#ff4444';
    if (this.player.powerState === 'super') shirtColor = '#ff6666';
    if (this.player.powerState === 'fire') shirtColor = '#ffaa00';
    
    this.ctx.fillStyle = shirtColor;
    this.ctx.fillRect(x + 8, y + 16, 16, this.player.height > 48 ? 24 : 20);
    
    // Head (skin tone)
    this.ctx.fillStyle = '#ffdbac';
    this.ctx.fillRect(x + 10, y, 12, 16);
    
    // Hat (blue cap)
    this.ctx.fillStyle = '#4444ff';
    this.ctx.fillRect(x + 8, y, 16, 8);
    this.ctx.fillRect(x + 6, y + 2, 20, 4); // Hat brim
    
    // Hat emblem
    this.ctx.fillStyle = '#ffff00';
    this.ctx.fillRect(x + 14, y + 2, 4, 4);
    
    // Pants (blue overalls)
    this.ctx.fillStyle = '#2222aa';
    this.ctx.fillRect(x + 8, y + (this.player.height > 48 ? 40 : 36), 16, 12);
    
    // Special one-legged design - single leg in center
    this.ctx.fillStyle = '#ffdbac';
    this.ctx.fillRect(x + 12, y + this.player.height - 8, 8, 8);
    
    // Shoe (brown boot)
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(x + 10, y + this.player.height - 4, 12, 4);
    
    // Eyes
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(x + 12, y + 6, 2, 2);
    this.ctx.fillRect(x + 18, y + 6, 2, 2);
    
    // Mustache
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(x + 12, y + 10, 8, 2);
    
    // Carrying object indicator
    if (this.player.carryingObject) {
      this.ctx.strokeStyle = '#ffff00';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(
        this.player.carryingObject.x - 2, 
        this.player.carryingObject.y - 2, 
        this.player.carryingObject.width + 4, 
        this.player.carryingObject.height + 4
      );
    }
    
    this.ctx.restore();
  }

  drawEnemies() {
    this.enemies.forEach(enemy => {
      if (!enemy.alive || enemy.carried) return;
      
      this.ctx.save();
      
      // Flicker if stunned
      if (enemy.stunned && Math.floor(Date.now() / 150) % 2) {
        this.ctx.globalAlpha = 0.7;
      }
      
      switch (enemy.type) {
        case 'goomba':
          this.ctx.fillStyle = '#8B4513';
          this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
          
          // Goomba face
          this.ctx.fillStyle = '#000';
          this.ctx.fillRect(enemy.x + 4, enemy.y + 6, 2, 2);
          this.ctx.fillRect(enemy.x + 18, enemy.y + 6, 2, 2);
          this.ctx.fillRect(enemy.x + 8, enemy.y + 12, 8, 2);
          
          // Goomba feet
          this.ctx.fillStyle = '#654321';
          this.ctx.fillRect(enemy.x + 2, enemy.y + 20, 6, 4);
          this.ctx.fillRect(enemy.x + 16, enemy.y + 20, 6, 4);
          break;
          
        case 'koopa':
          // Shell
          this.ctx.fillStyle = enemy.stunned ? '#90EE90' : '#228B22';
          this.ctx.fillRect(enemy.x, enemy.y + 8, enemy.width, enemy.height - 16);
          
          if (!enemy.stunned) {
            // Head
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillRect(enemy.x + 4, enemy.y, 20, 16);
            
            // Eyes
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(enemy.x + 8, enemy.y + 4, 2, 2);
            this.ctx.fillRect(enemy.x + 18, enemy.y + 4, 2, 2);
            
            // Legs
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillRect(enemy.x + 6, enemy.y + 24, 4, 8);
            this.ctx.fillRect(enemy.x + 18, enemy.y + 24, 4, 8);
          }
          break;
          
        case 'piranha':
          // Stem
          this.ctx.fillStyle = '#228B22';
          this.ctx.fillRect(enemy.x + 8, enemy.y + 16, 8, 8);
          
          // Head
          this.ctx.fillStyle = '#8B0000';
          this.ctx.fillRect(enemy.x, enemy.y, enemy.width, 16);
          
          // Teeth
          this.ctx.fillStyle = '#fff';
          this.ctx.fillRect(enemy.x + 4, enemy.y + 8, 2, 4);
          this.ctx.fillRect(enemy.x + 8, enemy.y + 8, 2, 4);
          this.ctx.fillRect(enemy.x + 12, enemy.y + 8, 2, 4);
          this.ctx.fillRect(enemy.x + 16, enemy.y + 8, 2, 4);
          break;
      }
      
      this.ctx.restore();
    });
  }

  drawCoins() {
    this.coins.forEach(coin => {
      if (coin.collected) return;
      
      // Animated coin
      const spin = Math.sin(coin.animTimer * 0.01) * 0.5 + 0.5;
      this.ctx.fillStyle = `hsl(45, 100%, ${50 + spin * 30}%)`;
      this.ctx.beginPath();
      this.ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, coin.width/2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Coin symbol
      this.ctx.fillStyle = '#8B4513';
      this.ctx.font = '12px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('$', coin.x + coin.width/2, coin.y + coin.height/2 + 4);
      
      // Shine effect
      this.ctx.fillStyle = '#ffff88';
      this.ctx.beginPath();
      this.ctx.arc(coin.x + coin.width/2 - 3, coin.y + coin.height/2 - 3, 2, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  drawPowerups() {
    this.powerups.forEach(powerup => {
      if (powerup.collected) return;
      
      switch (powerup.type) {
        case 'mushroom':
          // Mushroom cap
          this.ctx.fillStyle = '#ff4444';
          this.ctx.fillRect(powerup.x, powerup.y, powerup.width, 12);
          
          // Spots
          this.ctx.fillStyle = '#fff';
          this.ctx.fillRect(powerup.x + 2, powerup.y + 2, 3, 3);
          this.ctx.fillRect(powerup.x + 10, powerup.y + 2, 3, 3);
          this.ctx.fillRect(powerup.x + 6, powerup.y + 6, 3, 3);
          
          // Stem
          this.ctx.fillStyle = '#ffdbac';
          this.ctx.fillRect(powerup.x + 6, powerup.y + 12, 4, 4);
          break;
          
        case 'fireFlower':
          // Flower petals
          this.ctx.fillStyle = '#ff6600';
          this.ctx.fillRect(powerup.x + 2, powerup.y, 12, 4);
          this.ctx.fillRect(powerup.x, powerup.y + 2, 4, 12);
          this.ctx.fillRect(powerup.x + 12, powerup.y + 2, 4, 12);
          this.ctx.fillRect(powerup.x + 2, powerup.y + 12, 12, 4);
          
          // Center
          this.ctx.fillStyle = '#ffff00';
          this.ctx.fillRect(powerup.x + 6, powerup.y + 6, 4, 4);
          break;
      }
    });
  }

  drawProjectiles() {
    this.projectiles.forEach(projectile => {
      switch (projectile.type) {
        case 'fireball':
          this.ctx.fillStyle = '#ff4444';
          this.ctx.beginPath();
          this.ctx.arc(
            projectile.x + projectile.width/2, 
            projectile.y + projectile.height/2, 
            projectile.width/2, 
            0, Math.PI * 2
          );
          this.ctx.fill();
          
          // Inner glow
          this.ctx.fillStyle = '#ffaa00';
          this.ctx.beginPath();
          this.ctx.arc(
            projectile.x + projectile.width/2, 
            projectile.y + projectile.height/2, 
            projectile.width/4, 
            0, Math.PI * 2
          );
          this.ctx.fill();
          break;
          
        case 'thrown_enemy':
          if (projectile.enemy) {
            // Draw spinning enemy
            this.ctx.save();
            this.ctx.translate(
              projectile.x + projectile.width/2, 
              projectile.y + projectile.height/2
            );
            this.ctx.rotate(Date.now() * 0.01);
            this.ctx.fillStyle = projectile.enemy.color;
            this.ctx.fillRect(
              -projectile.width/2, 
              -projectile.height/2, 
              projectile.width, 
              projectile.height
            );
            this.ctx.restore();
          }
          break;
      }
    });
  }

  drawLevelInfo() {
    // Level name display
    const level = this.getLevelData();
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(10, 10, 200, 30);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '16px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Level ${this.currentLevel}: ${level.name}`, 15, 30);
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
    
    this.currentLevel = 1;
    this.levelData = this.getLevelData();
    this.init();
    this.start();
  }
}

export default GameEngine;