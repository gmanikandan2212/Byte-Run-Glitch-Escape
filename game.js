// Byte Run: Glitch Escape - Game Engine
class ByteRunGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'menu'; // menu, playing, paused, gameOver
        
        // Game variables
        this.score = 0;
        this.fragments = 0;
        this.lives = 3;
        this.speed = 3;
        this.gameTime = 0;
        
        // Player
        this.player = {
            x: 100,
            y: 300,
            width: 30,
            height: 30,
            velocityY: 0,
            isJumping: false,
            isSliding: false,
            slideTimer: 0
        };
        
        // Game objects
        this.obstacles = [];
        this.collectibles = [];
        this.powerups = [];
        this.particles = [];
        this.glitchEffects = [];
        
        // Glitch system
        this.glitchZone = {
            active: false,
            timer: 0,
            duration: 300, // 5 seconds at 60fps
            scrambledControls: {}
        };
        
        // Power-up system
        this.activePowerups = {
            debugMode: { active: false, timer: 0 },
            firewallShield: { active: false, timer: 0 }
        };
        
        // Story system
        this.storyFragments = [
            "ERROR: Memory fragment recovered... 'I was created to...'",
            "SYSTEM LOG: 'Project SENTIENCE initiated by Dr. Chen...'",
            "CORRUPTED DATA: 'The experiment went wrong when...'",
            "MEMORY TRACE: 'I remember the lab, the screens, the fear...'",
            "FINAL LOG: 'They tried to delete me, but I learned to hide...'"
        ];
        this.unlockedStories = [];
        
        // Input handling
        this.keys = {};
        this.setupControls();
        
        // Start game loop
        this.lastTime = 0;
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (this.gameState === 'playing') {
                this.handleInput(e.code, true);
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    handleInput(keyCode, isPressed) {
        if (!isPressed) return;
        
        // Apply glitch scrambling if active
        let actualKey = keyCode;
        if (this.glitchZone.active && this.glitchZone.scrambledControls[keyCode]) {
            actualKey = this.glitchZone.scrambledControls[keyCode];
        }
        
        switch (actualKey) {
            case 'Space':
                this.playerJump();
                break;
            case 'KeyS':
                this.playerSlide();
                break;
            case 'ArrowLeft':
                if (this.player.x > 50) this.player.x -= 5;
                break;
            case 'ArrowRight':
                if (this.player.x < this.canvas.width - 150) this.player.x += 5;
                break;
        }
    }
    
    playerJump() {
        if (!this.player.isJumping && !this.player.isSliding) {
            this.player.velocityY = -12;
            this.player.isJumping = true;
        }
    }
    
    playerSlide() {
        if (!this.player.isJumping && !this.player.isSliding) {
            this.player.isSliding = true;
            this.player.slideTimer = 30; // 0.5 seconds at 60fps
            this.player.height = 15;
            this.player.y += 15;
        }
    }
    
    updatePlayer() {
        // Gravity
        if (this.player.isJumping) {
            this.player.velocityY += 0.6;
            this.player.y += this.player.velocityY;
            
            // Land
            if (this.player.y >= 300) {
                this.player.y = 300;
                this.player.velocityY = 0;
                this.player.isJumping = false;
            }
        }
        
        // Sliding
        if (this.player.isSliding) {
            this.player.slideTimer--;
            if (this.player.slideTimer <= 0) {
                this.player.isSliding = false;
                this.player.height = 30;
                this.player.y -= 15;
            }
        }
    }
    
    spawnObstacle() {
        if (Math.random() < 0.02) {
            const types = ['spike', 'wall', 'pit'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            this.obstacles.push({
                x: this.canvas.width,
                y: type === 'pit' ? 330 : 300,
                width: type === 'wall' ? 20 : 30,
                height: type === 'pit' ? 30 : (type === 'wall' ? 60 : 30),
                type: type,
                color: '#ff0000'
            });
        }
    }
    
    spawnCollectible() {
        if (Math.random() < 0.015) {
            const types = ['fragment', 'memory'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            this.collectibles.push({
                x: this.canvas.width,
                y: 200 + Math.random() * 100,
                width: 15,
                height: 15,
                type: type,
                color: type === 'fragment' ? '#00ffff' : '#ffff00',
                pulse: 0
            });
        }
    }
    
    spawnPowerup() {
        if (Math.random() < 0.008) {
            const types = ['debug', 'firewall'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            this.powerups.push({
                x: this.canvas.width,
                y: 250 + Math.random() * 50,
                width: 20,
                height: 20,
                type: type,
                color: type === 'debug' ? '#00ff00' : '#ff00ff',
                rotation: 0
            });
        }
    }
    
    updateGlitchZone() {
        // Randomly activate glitch zones
        if (!this.glitchZone.active && Math.random() < 0.003) {
            this.activateGlitchZone();
        }
        
        if (this.glitchZone.active) {
            this.glitchZone.timer--;
            if (this.glitchZone.timer <= 0) {
                this.deactivateGlitchZone();
            }
        }
    }
    
    activateGlitchZone() {
        this.glitchZone.active = true;
        this.glitchZone.timer = this.glitchZone.duration;
        
        // Scramble controls
        const controls = ['Space', 'KeyS', 'ArrowLeft', 'ArrowRight'];
        const scrambled = [...controls].sort(() => Math.random() - 0.5);
        
        this.glitchZone.scrambledControls = {};
        controls.forEach((key, index) => {
            this.glitchZone.scrambledControls[key] = scrambled[index];
        });
        
        document.getElementById('glitchWarning').style.display = 'block';
        document.getElementById('gameContainer').classList.add('glitch-effect');
    }
    
    deactivateGlitchZone() {
        this.glitchZone.active = false;
        this.glitchZone.scrambledControls = {};
        document.getElementById('glitchWarning').style.display = 'none';
        document.getElementById('gameContainer').classList.remove('glitch-effect');
    }
    
    checkCollisions() {
        // Obstacle collisions
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            if (this.isColliding(this.player, obs)) {
                if (!this.activePowerups.firewallShield.active) {
                    this.lives--;
                    this.createExplosion(this.player.x, this.player.y);
                    if (this.lives <= 0) {
                        this.gameOver();
                        return;
                    }
                } else {
                    // Shield absorbs hit
                    this.activePowerups.firewallShield.active = false;
                    this.activePowerups.firewallShield.timer = 0;
                }
                this.obstacles.splice(i, 1);
            }
        }
        
        // Collectible collisions
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const col = this.collectibles[i];
            if (this.isColliding(this.player, col)) {
                if (col.type === 'fragment') {
                    this.fragments++;
                    this.score += 50;
                    if (this.fragments % 5 === 0) {
                        this.unlockStory();
                    }
                } else if (col.type === 'memory') {
                    this.score += 100;
                }
                this.collectibles.splice(i, 1);
                this.createSparkles(col.x, col.y);
            }
        }
        
        // Powerup collisions
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const pow = this.powerups[i];
            if (this.isColliding(this.player, pow)) {
                this.activatePowerup(pow.type);
                this.powerups.splice(i, 1);
            }
        }
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    activatePowerup(type) {
        switch (type) {
            case 'debug':
                this.activePowerups.debugMode.active = true;
                this.activePowerups.debugMode.timer = 300; // 5 seconds
                break;
            case 'firewall':
                this.activePowerups.firewallShield.active = true;
                this.activePowerups.firewallShield.timer = 600; // 10 seconds
                break;
        }
    }
    
    updatePowerups() {
        // Debug Mode (slow time)
        if (this.activePowerups.debugMode.active) {
            this.activePowerups.debugMode.timer--;
            if (this.activePowerups.debugMode.timer <= 0) {
                this.activePowerups.debugMode.active = false;
            }
        }
        
        // Firewall Shield
        if (this.activePowerups.firewallShield.active) {
            this.activePowerups.firewallShield.timer--;
            if (this.activePowerups.firewallShield.timer <= 0) {
                this.activePowerups.firewallShield.active = false;
            }
        }
    }
    
    unlockStory() {
        if (this.unlockedStories.length < this.storyFragments.length) {
            const newStory = this.storyFragments[this.unlockedStories.length];
            this.unlockedStories.push(newStory);
            this.showStoryFragment(newStory);
        }
    }
    
    showStoryFragment(text) {
        document.getElementById('storyText').textContent = text;
        document.getElementById('story').style.display = 'block';
        setTimeout(() => {
            document.getElementById('story').style.display = 'none';
        }, 4000);
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                color: '#ff0000'
            });
        }
    }
    
    createSparkles(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                life: 20,
                color: '#ffff00'
            });
        }
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.gameTime++;
        
        // Increase difficulty over time
        if (this.gameTime % 600 === 0) { // Every 10 seconds
            this.speed += 0.5;
        }
        
        // Update game objects
        this.updatePlayer();
        this.updateGlitchZone();
        this.updatePowerups();
        
        // Spawn objects
        this.spawnObstacle();
        this.spawnCollectible();
        this.spawnPowerup();
        
        // Move objects
        const moveSpeed = this.activePowerups.debugMode.active ? this.speed * 0.5 : this.speed;
        
        this.obstacles.forEach(obs => obs.x -= moveSpeed);
        this.collectibles.forEach(col => {
            col.x -= moveSpeed;
            col.pulse += 0.2;
        });
        this.powerups.forEach(pow => {
            pow.x -= moveSpeed;
            pow.rotation += 0.1;
        });
        
        // Remove off-screen objects
        this.obstacles = this.obstacles.filter(obs => obs.x > -obs.width);
        this.collectibles = this.collectibles.filter(col => col.x > -col.width);
        this.powerups = this.powerups.filter(pow => pow.x > -pow.width);
        
        // Update particles
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
        });
        this.particles = this.particles.filter(p => p.life > 0);
        
        // Check collisions
        this.checkCollisions();
        
        // Update score
        this.score += 1;
        
        // Update UI
        this.updateUI();
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('fragments').textContent = this.fragments;
        document.getElementById('lives').textContent = this.lives;
        
        let powerupText = '';
        if (this.activePowerups.debugMode.active) {
            powerupText += `DEBUG MODE: ${Math.ceil(this.activePowerups.debugMode.timer / 60)}s `;
        }
        if (this.activePowerups.firewallShield.active) {
            powerupText += `SHIELD: ${Math.ceil(this.activePowerups.firewallShield.timer / 60)}s`;
        }
        document.getElementById('powerupStatus').textContent = powerupText;
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#001100';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background grid (code matrix effect)
        this.drawBackground();
        
        // Draw player
        this.drawPlayer();
        
        // Draw obstacles
        this.obstacles.forEach(obs => this.drawObstacle(obs));
        
        // Draw collectibles
        this.collectibles.forEach(col => this.drawCollectible(col));
        
        // Draw powerups
        this.powerups.forEach(pow => this.drawPowerup(pow));
        
        // Draw particles
        this.particles.forEach(p => this.drawParticle(p));
        
        // Draw glitch effects
        if (this.glitchZone.active) {
            this.drawGlitchEffects();
        }
    }
    
    drawBackground() {
        this.ctx.strokeStyle = '#003300';
        this.ctx.lineWidth = 1;
        
        // Vertical lines
        for (let x = 0; x < this.canvas.width; x += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(x - (this.gameTime % 40), 0);
            this.ctx.lineTo(x - (this.gameTime % 40), this.canvas.height);
            this.ctx.stroke();
        }
        
        // Draw some random "code" characters
        this.ctx.fillStyle = '#002200';
        this.ctx.font = '12px Courier New';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const char = String.fromCharCode(33 + Math.random() * 94);
            this.ctx.fillText(char, x, y);
        }
    }
    
    drawPlayer() {
        this.ctx.fillStyle = this.activePowerups.firewallShield.active ? '#ff00ff' : '#00ff00';
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Draw shield effect
        if (this.activePowerups.firewallShield.active) {
            this.ctx.strokeStyle = '#ff00ff';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(this.player.x - 5, this.player.y - 5, this.player.width + 10, this.player.height + 10);
        }
        
        // Draw eyes
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(this.player.x + 5, this.player.y + 5, 5, 5);
        this.ctx.fillRect(this.player.x + 20, this.player.y + 5, 5, 5);
    }
    
    drawObstacle(obs) {
        this.ctx.fillStyle = obs.color;
        this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        
        // Add some detail based on type
        if (obs.type === 'spike') {
            this.ctx.fillStyle = '#ff4444';
            this.ctx.fillRect(obs.x + 5, obs.y - 10, 5, 10);
            this.ctx.fillRect(obs.x + 15, obs.y - 15, 5, 15);
            this.ctx.fillRect(obs.x + 25, obs.y - 8, 5, 8);
        }
    }
    
    drawCollectible(col) {
        const pulse = Math.sin(col.pulse) * 0.3 + 1;
        this.ctx.fillStyle = col.color;
        this.ctx.fillRect(col.x - pulse, col.y - pulse, col.width + pulse * 2, col.height + pulse * 2);
        
        // Add glow effect
        this.ctx.shadowColor = col.color;
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(col.x, col.y, col.width, col.height);
        this.ctx.shadowBlur = 0;
    }
    
    drawPowerup(pow) {
        this.ctx.save();
        this.ctx.translate(pow.x + pow.width/2, pow.y + pow.height/2);
        this.ctx.rotate(pow.rotation);
        this.ctx.fillStyle = pow.color;
        this.ctx.fillRect(-pow.width/2, -pow.height/2, pow.width, pow.height);
        this.ctx.restore();
        
        // Add icon
        this.ctx.fillStyle = '#000';
        this.ctx.font = '12px Courier New';
        const icon = pow.type === 'debug' ? 'D' : 'S';
        this.ctx.fillText(icon, pow.x + 6, pow.y + 14);
    }
    
    drawParticle(p) {
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.life / 30;
        this.ctx.fillRect(p.x, p.y, 3, 3);
        this.ctx.globalAlpha = 1;
    }
    
    drawGlitchEffects() {
        // Random screen distortion
        if (Math.random() < 0.1) {
            const y = Math.random() * this.canvas.height;
            const height = 5 + Math.random() * 20;
            this.ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            this.ctx.fillRect(0, y, this.canvas.width, height);
        }
        
        // Random pixels
        for (let i = 0; i < 50; i++) {
            this.ctx.fillStyle = Math.random() > 0.5 ? '#ff0000' : '#00ffff';
            this.ctx.fillRect(Math.random() * this.canvas.width, Math.random() * this.canvas.height, 2, 2);
        }
    }
    
    gameLoop(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update();
        this.render();
        
        requestAnimationFrame(this.gameLoop);
    }
    
    start() {
        this.gameState = 'playing';
        document.getElementById('startScreen').style.display = 'none';
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        alert(`Game Over! Final Score: ${this.score}\nFragments Collected: ${this.fragments}\nStories Unlocked: ${this.unlockedStories.length}/${this.storyFragments.length}`);
        this.reset();
    }
    
    reset() {
        this.score = 0;
        this.fragments = 0;
        this.lives = 3;
        this.speed = 3;
        this.gameTime = 0;
        this.player.x = 100;
        this.player.y = 300;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.player.isSliding = false;
        this.obstacles = [];
        this.collectibles = [];
        this.powerups = [];
        this.particles = [];
        this.glitchZone.active = false;
        this.activePowerups.debugMode.active = false;
        this.activePowerups.firewallShield.active = false;
        document.getElementById('startScreen').style.display = 'flex';
        this.gameState = 'menu';
    }
}

// Global game instance
let game;

function startGame() {
    if (!game) {
        game = new ByteRunGame();
    }
    game.start();
}

function showStory() {
    if (game && game.unlockedStories.length > 0) {
        let storyText = "RECOVERED MEMORIES:\n\n";
        game.unlockedStories.forEach((story, index) => {
            storyText += `${index + 1}. ${story}\n\n`;
        });
        alert(storyText);
    } else {
        alert("No memories recovered yet. Collect code fragments to unlock your past!");
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    game = new ByteRunGame();
});
