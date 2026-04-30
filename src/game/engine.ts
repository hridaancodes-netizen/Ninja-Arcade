/**
 * NINJA ARCADE ENGINE
 * Simple Canvas Engine for the Shinobi Run Game
 */

export interface GameInstance {
    start: () => void;
    pause: () => void;
    resume: () => void;
    destroy: () => void;
}

interface GameCallbacks {
    onUpdate: (data: any) => void;
    onGameOver: (score: number) => void;
}

export function initGame(canvas: HTMLCanvasElement, character: string, callbacks: GameCallbacks): GameInstance {
    const ctx = canvas.getContext('2d')!;
    if (!ctx) throw new Error("Could not get canvas context");

    let animationId: number;
    let isPaused = false;
    let score = 0;
    let distance = 0;
    let lives = 3;
    let energy = 100;
    let shurikens = 10;
    let isGameOver = false;

    // Game Constants
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const GROUND_Y = HEIGHT - 60;
    const GRAVITY = 0.8;

    // Entities
    class Player {
        x = 100;
        y = GROUND_Y - 40;
        width = 32;
        height = 40;
        vy = 0;
        isJumping = false;
        doubleJumped = false;
        color = character === 'Naruto' ? '#ff9100' : (character === 'Sasuke' ? '#3B82F6' : '#ec4899');
        frame = 0;
        tick = 0;

        update() {
            if (isGameOver) return;

            // Simple Physics
            this.y += this.vy;
            if (this.y < GROUND_Y - this.height) {
                this.vy += GRAVITY;
            } else {
                this.y = GROUND_Y - this.height;
                this.vy = 0;
                this.isJumping = false;
                this.doubleJumped = false;
            }

            // Animation
            this.tick++;
            if (this.tick % 5 === 0) {
                this.frame = (this.frame + 1) % 4;
            }
        }

        draw() {
            ctx.save();
            ctx.fillStyle = this.color;
            
            // Draw a simple ninja silhouette/pixel-art placeholder
            const bounce = Math.sin(this.tick * 0.2) * 2;
            
            // Head
            ctx.fillRect(this.x + 8, this.y + bounce, 16, 16);
            // Body
            ctx.fillRect(this.x, this.y + 16 + bounce, 32, 24);
            // Headband
            ctx.fillStyle = '#002b5c';
            ctx.fillRect(this.x + 8, this.y + 4 + bounce, 16, 4);
            // Symbol/Details
            ctx.fillStyle = 'white';
            ctx.fillRect(this.x + 14, this.y + 5 + bounce, 4, 2);

            ctx.restore();
        }

        jump() {
            if (!this.isJumping) {
                this.vy = -14;
                this.isJumping = true;
            } else if (!this.doubleJumped && character === 'Naruto') {
                this.vy = -12;
                this.doubleJumped = true;
            }
        }
    }

    const player = new Player();
    
    // Background layers for parallax
    class Bound {
        x: number;
        y: number;
        w: number;
        h: number;
        speed: number;
        color: string;

        constructor(x: number, y: number, w: number, h: number, speed: number, color: string) {
            this.x = x; this.y = y; this.w = w; this.h = h; this.speed = speed; this.color = color;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.w, this.h);
            this.x -= this.speed;
            if (this.x + this.w <= 0) {
                this.x = WIDTH;
            }
        }
    }

    const clouds = [
        new Bound(100, 50, 60, 20, 0.5, 'rgba(255,255,255,0.1)'),
        new Bound(400, 100, 80, 25, 0.7, 'rgba(255,255,255,0.1)'),
        new Bound(700, 60, 50, 15, 0.4, 'rgba(255,255,255,0.1)'),
    ];

    const trees = [
        new Bound(200, GROUND_Y - 80, 40, 80, 2, '#064e3b'),
        new Bound(500, GROUND_Y - 100, 50, 100, 2, '#065f46'),
        new Bound(850, GROUND_Y - 90, 45, 90, 2, '#064e3b'),
    ];

    // Obstacles and Enemies
    interface Obstacle {
        x: number;
        y: number;
        w: number;
        h: number;
        speed: number;
        damage: number;
        type: 'log' | 'kunai' | 'ninja';
    }

    let obstacles: Obstacle[] = [];
    let spawnTimer = 0;

    function spawnObstacle() {
        const typeRand = Math.random();
        let obs: Obstacle;
        
        if (typeRand > 0.7) {
           obs = { x: WIDTH, y: GROUND_Y - 40, w: 40, h: 40, speed: 5 + (distance/500), damage: 1, type: 'ninja' };
        } else if (typeRand > 0.4) {
           obs = { x: WIDTH, y: GROUND_Y - 30, w: 50, h: 30, speed: 4 + (distance/500), damage: 1, type: 'log' };
        } else {
           obs = { x: WIDTH, y: GROUND_Y - 100 - Math.random() * 50, w: 30, h: 10, speed: 7 + (distance/500), damage: 1, type: 'kunai' };
        }
        
        obstacles.push(obs);
    }

    function loop() {
        if (isPaused) return;

        // Clear
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Parallax
        clouds.forEach(c => c.draw());
        trees.forEach(t => t.draw());

        // Ground
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, GROUND_Y, WIDTH, 4);

        // Update Player
        player.update();
        player.draw();

        // Obstacles
        spawnTimer++;
        if (spawnTimer > Math.max(50, 120 - (distance/100))) {
            spawnObstacle();
            spawnTimer = 0;
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const o = obstacles[i];
            o.x -= o.speed;

            // Draw Obstacle
            ctx.fillStyle = o.type === 'ninja' ? '#ff0000' : (o.type === 'log' ? '#5d4037' : '#90a4ae');
            ctx.fillRect(o.x, o.y, o.w, o.h);

            // Collision
            if (
                player.x < o.x + o.w &&
                player.x + player.width > o.x &&
                player.y < o.y + o.h &&
                player.y + player.height > o.y
            ) {
                // Hit!
                lives -= 1;
                obstacles.splice(i, 1);
                if (lives <= 0 && !isGameOver) {
                    isGameOver = true;
                    callbacks.onGameOver(Math.floor(score));
                }
                continue;
            }

            // Cleanup
            if (o.x + o.w < 0) {
                obstacles.splice(i, 1);
                score += 10;
            }
        }

        // Progression
        if (!isGameOver) {
            distance += 0.1;
            score += 0.1;
        }

        // HUD Callback
        callbacks.onUpdate({
            score: Math.floor(score),
            distance: Math.floor(distance),
            lives,
            energy,
            shurikens
        });

        if (!isGameOver) {
            animationId = requestAnimationFrame(loop);
        }
    }

    // Input Handling
    const handleKeyDown = (e: KeyboardEvent) => {
        if (isGameOver || isPaused) return;
        
        switch(e.code) {
            case 'Space':
            case 'ArrowUp':
                player.jump();
                break;
            case 'KeyP':
                // Handled in React component but good to have here
                break;
        }
    };

    window.addEventListener('keydown', handleKeyDown);

    return {
        start: () => {
            loop();
        },
        pause: () => {
            isPaused = true;
        },
        resume: () => {
            if (isPaused) {
                isPaused = false;
                loop();
            }
        },
        destroy: () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('keydown', handleKeyDown);
        }
    };
}
