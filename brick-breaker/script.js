const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const victoryScreen = document.getElementById('victoryScreen');
const finalScoreElement = document.getElementById('finalScore');
const winScoreElement = document.getElementById('winScore');

// Game State
let GAME_STATE = {
    START: 0,
    RUNNING: 1,
    GAME_OVER: 2,
    VICTORY: 3
};
let currentState = GAME_STATE.START;
let animationId;

let score = 0;
let lives = 3;

// Paddle
const paddleWidth = 120;
const paddleHeight = 15;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;
const paddleSpeed = 8;

// Ball
let ballRadius = 8;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 4;
let dy = -4;
const maxSpeed = 10;
const baseSpeed = 5;

// Bricks
const brickRowCount = 6;
const brickColumnCount = 9;
const brickWidth = 72;
const brickHeight = 24;
const brickPadding = 12;
const brickOffsetTop = 60;
const brickOffsetLeft = 28;

let bricks = [];
// Neon colors for each row
const brickColors = ['#ff0055', '#ff00c8', '#b000ff', '#0044ff', '#00f3ff', '#00ff66'];

function initBricks() {
    bricks = [];
    for(let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for(let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = { x: 0, y: 0, status: 1 };
        }
    }
}
initBricks();

// Controls
document.addEventListener('keydown', keyDownHandler, false);
document.addEventListener('keyup', keyUpHandler, false);

function keyDownHandler(e) {
    if(e.key == 'Right' || e.key == 'ArrowRight') {
        rightPressed = true;
    }
    else if(e.key == 'Left' || e.key == 'ArrowLeft') {
        leftPressed = true;
    }
    else if(e.key == ' ' || e.code == 'Space') {
        if(currentState === GAME_STATE.START) {
            startGame();
        } else if (currentState === GAME_STATE.GAME_OVER || currentState === GAME_STATE.VICTORY) {
            resetGame();
        }
    }
}

function keyUpHandler(e) {
    if(e.key == 'Right' || e.key == 'ArrowRight') {
        rightPressed = false;
    }
    else if(e.key == 'Left' || e.key == 'ArrowLeft') {
        leftPressed = false;
    }
}

// Logic
function collisionDetection() {
    let activeBricks = 0;
    for(let c = 0; c < brickColumnCount; c++) {
        for(let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if(b.status == 1) {
                activeBricks++;
                // Check collision
                if(x + ballRadius > b.x && x - ballRadius < b.x + brickWidth && 
                   y + ballRadius > b.y && y - ballRadius < b.y + brickHeight) {
                    
                    // Determine which side was hit to reverse correct velocity
                    let hitFromTopOrBottom = false;
                    
                    if (y < b.y || y > b.y + brickHeight) { // Hits top or bottom
                        dy = -dy;
                        hitFromTopOrBottom = true;
                    } 
                    if (!hitFromTopOrBottom) { // Hits sides
                        dx = -dx;
                    }
                    
                    b.status = 0;
                    score += 10;
                    scoreElement.innerText = score;
                    createParticles(b.x + brickWidth/2, b.y + brickHeight/2, brickColors[r]);
                }
            }
        }
    }
    if(activeBricks === 0 && currentState === GAME_STATE.RUNNING) {
        currentState = GAME_STATE.VICTORY;
        winScoreElement.innerText = score;
        victoryScreen.classList.remove('hidden');
    }
}

// Particles effect
let particles = [];
function createParticles(px, py, color) {
    for(let i=0; i<15; i++){
        particles.push({
            x: px, y: py,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1,
            color: color
        });
    }
}

function drawParticles() {
    for(let i=0; i<particles.length; i++){
        let p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI*2);
        ctx.fillStyle = `rgba(${hexToRgb(p.color)}, ${p.life})`;
        ctx.fill();
        ctx.closePath();
        
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.03;
    }
    particles = particles.filter(p => p.life > 0);
}

function hexToRgb(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255,255,255';
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI*2);
    ctx.fillStyle = '#00f3ff';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00f3ff';
    ctx.fill();
    ctx.shadowBlur = 0; // reset
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight, 5);
    ctx.fillStyle = '#ff00c8';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00c8';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.closePath();
}

function drawBricks() {
    for(let c = 0; c < brickColumnCount; c++) {
        for(let r = 0; r < brickRowCount; r++) {
            if(bricks[c][r].status == 1) {
                let brickX = (c*(brickWidth+brickPadding)) + brickOffsetLeft;
                let brickY = (r*(brickHeight+brickPadding)) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                ctx.fillStyle = brickColors[r];
                ctx.shadowBlur = 10;
                ctx.shadowColor = brickColors[r];
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.closePath();
            }
        }
    }
}

function draw() {
    if(currentState !== GAME_STATE.RUNNING) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBricks();
    drawBall();
    drawPaddle();
    drawParticles();
    collisionDetection();

    // Wall collision
    if(x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }
    if(y + dy < ballRadius) {
        dy = -dy;
    } else if(y + dy > canvas.height - ballRadius - paddleHeight - 10) {
        // Paddle collision area
        if(x > paddleX && x < paddleX + paddleWidth && dy > 0) {
            // Check exact hit on top of the paddle
            dy = -dy;
            
            // angle logic based on hit point on paddle
            let hitPoint = x - (paddleX + paddleWidth/2);
            let normalizedHitPoint = hitPoint / (paddleWidth/2);
            
            // Adjust X velocity based on where it hit the paddle
            dx = normalizedHitPoint * baseSpeed * 1.5;
            
            // Normalize speed to prevent slowing down too much horizontally
            let currentSpeed = Math.sqrt(dx*dx + dy*dy);
            let targetSpeed = Math.min(currentSpeed + 0.2, maxSpeed);
            
            let factor = targetSpeed / currentSpeed;
            dx *= factor;
            dy *= factor;
            
        } else if(y + dy > canvas.height - ballRadius) {
            // Ball dropped
            lives--;
            livesElement.innerText = lives;
            if(!lives) {
                currentState = GAME_STATE.GAME_OVER;
                finalScoreElement.innerText = score;
                gameOverScreen.classList.remove('hidden');
            } else {
                x = canvas.width/2;
                y = canvas.height-30;
                dx = baseSpeed * (Math.random() > 0.5 ? 1 : -1);
                dy = -baseSpeed;
                paddleX = (canvas.width-paddleWidth)/2;
            }
        }
    }

    if(rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += paddleSpeed;
    }
    else if(leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }

    x += dx;
    y += dy;

    if(currentState === GAME_STATE.RUNNING){
        animationId = requestAnimationFrame(draw);
    }
}

function startGame() {
    x = canvas.width/2;
    y = canvas.height-30;
    dx = baseSpeed * (Math.random() > 0.5 ? 1 : -1);
    dy = -baseSpeed;
    currentState = GAME_STATE.RUNNING;
    startScreen.classList.add('hidden');
    draw();
}

function resetGame() {
    score = 0;
    lives = 3;
    scoreElement.innerText = score;
    livesElement.innerText = lives;
    initBricks();
    x = canvas.width/2;
    y = canvas.height-30;
    dx = baseSpeed * (Math.random() > 0.5 ? 1 : -1);
    dy = -baseSpeed;
    paddleX = (canvas.width-paddleWidth)/2;
    particles = [];
    
    gameOverScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    
    startGame();
}

// Initial draw for background
function initialRender() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawPaddle();
    drawBall();
}
initialRender();
