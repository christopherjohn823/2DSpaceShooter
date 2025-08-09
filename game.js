// 2D Space Shooter Game using Three.js
class SpaceShooterGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.player = null;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.stars = [];
        
        // Game state
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        // Input handling
        this.keys = {};
        this.lastShot = 0;
        this.shootCooldown = 150; // milliseconds
        
        // Game settings
        this.gameWidth = window.innerWidth;
        this.gameHeight = window.innerHeight;
        this.enemySpawnRate = 0.02;
        this.enemySpeed = 2;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.createPlayer();
        this.createStarField();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    setupScene() {
        // Create scene
        this.scene = new THREE.Scene();
        
        // Create camera (orthographic for 2D)
        this.camera = new THREE.OrthographicCamera(
            -this.gameWidth / 2, this.gameWidth / 2,
            this.gameHeight / 2, -this.gameHeight / 2,
            1, 1000
        );
        this.camera.position.z = 100;
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.gameWidth, this.gameHeight);
        this.renderer.setClearColor(0x000011);
        document.getElementById('gameContainer').appendChild(this.renderer.domElement);
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createPlayer() {
        // Create player spaceship geometry
        const geometry = new THREE.BufferGeometry();
        const vertices = new Float32Array([
            0, 20, 0,    // top
            -15, -20, 0, // bottom left
            15, -20, 0   // bottom right
        ]);
        geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x00ff00,
            side: THREE.DoubleSide
        });
        
        this.player = new THREE.Mesh(geometry, material);
        this.player.position.set(0, -this.gameHeight / 2 + 100, 0);
        this.scene.add(this.player);
    }
    
    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 200;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * this.gameWidth * 2;
            positions[i + 1] = (Math.random() - 0.5) * this.gameHeight * 2;
            positions[i + 2] = 0;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2
        });
        
        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }
    
    createBullet(x, y, direction = 1) {
        const geometry = new THREE.SphereGeometry(3, 8, 8);
        const material = new THREE.MeshBasicMaterial({ 
            color: direction > 0 ? 0x00ffff : 0xff0000 
        });
        
        const bullet = new THREE.Mesh(geometry, material);
        bullet.position.set(x, y, 0);
        bullet.userData = { 
            velocity: direction * 8,
            isPlayerBullet: direction > 0
        };
        
        this.bullets.push(bullet);
        this.scene.add(bullet);
    }
    
    createEnemy() {
        const geometry = new THREE.BufferGeometry();
        const vertices = new Float32Array([
            0, -15, 0,   // bottom
            -12, 15, 0,  // top left
            12, 15, 0    // top right
        ]);
        geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        
        const material = new THREE.MeshBasicMaterial({ 
            color: 0xff0000,
            side: THREE.DoubleSide
        });
        
        const enemy = new THREE.Mesh(geometry, material);
        enemy.position.set(
            (Math.random() - 0.5) * this.gameWidth,
            this.gameHeight / 2 + 50,
            0
        );
        
        enemy.userData = {
            speed: this.enemySpeed + Math.random() * 2,
            lastShot: 0,
            shootCooldown: 1000 + Math.random() * 2000
        };
        
        this.enemies.push(enemy);
        this.scene.add(enemy);
    }
    
    createExplosion(x, y, color = 0xffaa00) {
        const particleCount = 15;
        
        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(2, 6, 6);
            const material = new THREE.MeshBasicMaterial({ color: color });
            
            const particle = new THREE.Mesh(geometry, material);
            particle.position.set(x, y, 0);
            
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 3 + Math.random() * 4;
            
            particle.userData = {
                velocity: {
                    x: Math.cos(angle) * speed,
                    y: Math.sin(angle) * speed
                },
                life: 30 + Math.random() * 20,
                maxLife: 50
            };
            
            this.particles.push(particle);
            this.scene.add(particle);
        }
    }
    
    setupEventListeners() {
        // Keyboard input
        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
            
            if (event.code === 'Space') {
                event.preventDefault();
                this.shoot();
            }
            
            if (event.code === 'KeyR' && this.gameOver) {
                this.restart();
            }
        });
        
        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
        });
    }
    
    shoot() {
        const now = Date.now();
        if (now - this.lastShot > this.shootCooldown && !this.gameOver) {
            this.createBullet(this.player.position.x, this.player.position.y + 20);
            this.lastShot = now;
        }
    }
    
    updatePlayer() {
        if (this.gameOver) return;
        
        const speed = 5;
        
        // Movement
        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.player.position.y = Math.min(
                this.player.position.y + speed,
                this.gameHeight / 2 - 50
            );
        }
        if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.player.position.y = Math.max(
                this.player.position.y - speed,
                -this.gameHeight / 2 + 50
            );
        }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.player.position.x = Math.max(
                this.player.position.x - speed,
                -this.gameWidth / 2 + 20
            );
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.player.position.x = Math.min(
                this.player.position.x + speed,
                this.gameWidth / 2 - 20
            );
        }
    }
    
    updateBullets() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.position.y += bullet.userData.velocity;
            
            // Remove bullets that are off screen
            if (bullet.position.y > this.gameHeight / 2 + 50 || 
                bullet.position.y < -this.gameHeight / 2 - 50) {
                this.scene.remove(bullet);
                this.bullets.splice(i, 1);
            }
        }
    }
    
    updateEnemies() {
        const now = Date.now();
        
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.position.y -= enemy.userData.speed;
            
            // Enemy shooting
            if (now - enemy.userData.lastShot > enemy.userData.shootCooldown) {
                this.createBullet(enemy.position.x, enemy.position.y - 20, -1);
                enemy.userData.lastShot = now;
            }
            
            // Remove enemies that are off screen
            if (enemy.position.y < -this.gameHeight / 2 - 50) {
                this.scene.remove(enemy);
                this.enemies.splice(i, 1);
            }
        }
        
        // Spawn new enemies
        if (Math.random() < this.enemySpawnRate * this.level) {
            this.createEnemy();
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.position.x += particle.userData.velocity.x;
            particle.position.y += particle.userData.velocity.y;
            particle.userData.life--;
            
            // Fade out
            const alpha = particle.userData.life / particle.userData.maxLife;
            particle.material.opacity = alpha;
            particle.material.transparent = true;
            
            if (particle.userData.life <= 0) {
                this.scene.remove(particle);
                this.particles.splice(i, 1);
            }
        }
    }
    
    checkCollisions() {
        // Player bullets vs enemies
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (!bullet.userData.isPlayerBullet) continue;
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                const distance = bullet.position.distanceTo(enemy.position);
                
                if (distance < 20) {
                    // Hit!
                    this.createExplosion(enemy.position.x, enemy.position.y);
                    this.scene.remove(bullet);
                    this.scene.remove(enemy);
                    this.bullets.splice(i, 1);
                    this.enemies.splice(j, 1);
                    
                    this.score += 100;
                    this.updateUI();
                    break;
                }
            }
        }
        
        // Enemy bullets vs player
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.userData.isPlayerBullet) continue;
            
            const distance = bullet.position.distanceTo(this.player.position);
            if (distance < 25) {
                this.createExplosion(this.player.position.x, this.player.position.y, 0xff4444);
                this.scene.remove(bullet);
                this.bullets.splice(i, 1);
                
                this.lives--;
                this.updateUI();
                
                if (this.lives <= 0) {
                    this.endGame();
                }
                break;
            }
        }
        
        // Enemies vs player
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            const distance = enemy.position.distanceTo(this.player.position);
            
            if (distance < 30) {
                this.createExplosion(enemy.position.x, enemy.position.y);
                this.scene.remove(enemy);
                this.enemies.splice(i, 1);
                
                this.lives--;
                this.updateUI();
                
                if (this.lives <= 0) {
                    this.endGame();
                }
                break;
            }
        }
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        document.getElementById('level').textContent = this.level;
        
        // Level progression
        if (this.score > 0 && this.score % 1000 === 0) {
            this.level = Math.floor(this.score / 1000) + 1;
            this.enemySpawnRate = Math.min(0.05, 0.02 + (this.level - 1) * 0.005);
            this.enemySpeed = Math.min(5, 2 + (this.level - 1) * 0.3);
        }
    }
    
    endGame() {
        this.gameOver = true;
        document.getElementById('gameOver').style.display = 'block';
    }
    
    restart() {
        // Reset game state
        this.gameOver = false;
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.enemySpawnRate = 0.02;
        this.enemySpeed = 2;
        
        // Clear all game objects
        this.bullets.forEach(bullet => this.scene.remove(bullet));
        this.enemies.forEach(enemy => this.scene.remove(enemy));
        this.particles.forEach(particle => this.scene.remove(particle));
        
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        
        // Reset player position
        this.player.position.set(0, -this.gameHeight / 2 + 100, 0);
        
        // Update UI
        this.updateUI();
        document.getElementById('gameOver').style.display = 'none';
    }
    
    animateStars() {
        const positions = this.stars.geometry.attributes.position.array;
        
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= 1; // Move stars down
            
            // Wrap around
            if (positions[i] < -this.gameHeight) {
                positions[i] = this.gameHeight;
                positions[i - 1] = (Math.random() - 0.5) * this.gameWidth * 2;
            }
        }
        
        this.stars.geometry.attributes.position.needsUpdate = true;
    }
    
    onWindowResize() {
        this.gameWidth = window.innerWidth;
        this.gameHeight = window.innerHeight;
        
        this.camera.left = -this.gameWidth / 2;
        this.camera.right = this.gameWidth / 2;
        this.camera.top = this.gameHeight / 2;
        this.camera.bottom = -this.gameHeight / 2;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(this.gameWidth, this.gameHeight);
    }
    
    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());
        
        if (!this.paused) {
            this.updatePlayer();
            this.updateBullets();
            this.updateEnemies();
            this.updateParticles();
            this.checkCollisions();
            this.animateStars();
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new SpaceShooterGame();
});
