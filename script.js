
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const bestDisplay = document.getElementById("best");
const restartButton = document.getElementById("restart");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const groundY = 245;

let dino;
let obstacles;
let clouds;
let score;
let best = Number(localStorage.getItem("dinoBest")) || 0;
let speed;
let spawnTimer;
let gameOver;
let lastTime;
let animationId;

bestDisplay.textContent = best;

function resetGame() {
    dino = {
        x: 70,
        y: groundY - 48,
        width: 42,
        height: 48,
        velocityY: 0,
        jumping: false
    };

    obstacles = [];
    clouds = [
        { x: 200, y: 55 },
        { x: 550, y: 90 }
    ];

    score = 0;
    speed = 350;
    spawnTimer = 1;
    gameOver = false;
    lastTime = 0;

    scoreDisplay.textContent = "0";
    restartButton.style.display = "none";

    cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
}

function jump() {
    if (gameOver) return;

    if (!dino.jumping) {
        dino.velocityY = -650;
        dino.jumping = true;
    }
}

function createObstacle() {
    obstacles.push({
        x: WIDTH,
        y: groundY - 45,
        width: 25,
        height: 45
    });
}

function drawDino() {
    ctx.fillStyle = "#444";

    // Body
    ctx.fillRect(dino.x, dino.y + 12, 32, 36);

    // Head
    ctx.fillRect(dino.x + 20, dino.y, 28, 25);

    // Eye
    ctx.fillStyle = "white";
    ctx.fillRect(dino.x + 38, dino.y + 6, 5, 5);

    // Legs
    ctx.fillStyle = "#444";
    ctx.fillRect(dino.x + 5, dino.y + 40, 9, 8);
    ctx.fillRect(dino.x + 24, dino.y + 40, 9, 8);
}

function drawCactus(obstacle) {
    ctx.fillStyle = "#358B48";

    // Main stem
    ctx.fillRect(
        obstacle.x + 8,
        obstacle.y,
        13,
        obstacle.height
    );

    // Arms
    ctx.fillRect(obstacle.x, obstacle.y + 15, 10, 7);
    ctx.fillRect(obstacle.x, obstacle.y + 8, 7, 14);

    ctx.fillRect(obstacle.x + 18, obstacle.y + 25, 10, 7);
    ctx.fillRect(obstacle.x + 21, obstacle.y + 18, 7, 14);
}

function drawCloud(cloud) {
    ctx.fillStyle = "#e0e0e0";

    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, 14, 0, Math.PI * 2);
    ctx.arc(cloud.x + 18, cloud.y - 8, 18, 0, Math.PI * 2);
    ctx.arc(cloud.x + 38, cloud.y, 14, 0, Math.PI * 2);
    ctx.fill();
}

function drawBackground() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    clouds.forEach(drawCloud);

    ctx.fillStyle = "#777";
    ctx.fillRect(0, groundY, WIDTH, 2);
}

function collision(a, b) {
    return (
        a.x + 8 < b.x + b.width &&
        a.x + a.width - 5 > b.x &&
        a.y + 5 < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function endGame() {
    gameOver = true;
    restartButton.style.display = "inline-block";

    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#333";
    ctx.textAlign = "center";
    ctx.font = "bold 38px Arial";
    ctx.fillText("GAME OVER!", WIDTH / 2, 130);

    ctx.font = "18px Arial";
    ctx.fillText("Score: " + Math.floor(score), WIDTH / 2, 165);

    if (Math.floor(score) > best) {
        best = Math.floor(score);
        localStorage.setItem("dinoBest", best);
        bestDisplay.textContent = best;
    }
}

function update(delta) {
    if (gameOver) return;

    const dt = Math.min(delta, 0.04);

    // Dino physics
    dino.velocityY += 1800 * dt;
    dino.y += dino.velocityY * dt;

    if (dino.y >= groundY - dino.height) {
        dino.y = groundY - dino.height;
        dino.velocityY = 0;
        dino.jumping = false;
    }

    // Score and difficulty
    score += dt * 10;
    speed += dt * 4;
    scoreDisplay.textContent = Math.floor(score);

    // Spawn cacti
    spawnTimer -= dt;

    if (spawnTimer <= 0) {
        createObstacle();
        spawnTimer = 1 + Math.random() * 0.8;
    }

    // Move obstacles
    obstacles.forEach(obstacle => {
        obstacle.x -= speed * dt;

        if (collision(dino, obstacle)) {
            endGame();
        }
    });

    obstacles = obstacles.filter(
        obstacle => obstacle.x + obstacle.width > 0
    );

    // Move clouds
    clouds.forEach(cloud => {
        cloud.x -= 35 * dt;

        if (cloud.x < -60) {
            cloud.x = WIDTH + Math.random() * 100;
        }
    });
}

function draw() {
    drawBackground();

    obstacles.forEach(drawCactus);
    drawDino();
}

function gameLoop(timestamp) {
    if (gameOver) return;

    const delta = lastTime
        ? (timestamp - lastTime) / 1000
        : 0;

    lastTime = timestamp;

    update(delta);
    draw();

    if (!gameOver) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// Keyboard controls
document.addEventListener("keydown", event => {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        jump();
    }
});

// Mouse and touchscreen controls
canvas.addEventListener("pointerdown", jump);

restartButton.addEventListener("click", resetGame);

// Start the game
resetGame();

