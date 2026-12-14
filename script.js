// GET HTML ELEMENTS
const steve = document.getElementById("dino");
const gameArea = document.getElementById("game-area");
const startBtn = document.getElementById("start-btn");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("game-message");
// GAME SETTINGS
const gameSettings = {
    initialSpeed: 5,
    pointsPerEnemy: 20,
    speedIncrease: 0.5};
// GAME VARIABLES
let score = 0;
let gameSpeed = gameSettings.initialSpeed;
let gameRunning = false;
let jumping = false;
let jumpHeight = 0;
let jumpVelocity = 0;
let obstacles = [];
let obstacleTimer = null;
let animationFrame = null;
// START GAME
function startGame() {
    clearTimeout(obstacleTimer);
    cancelAnimationFrame(animationFrame);
    obstacles.forEach(obstacle => obstacle.element.remove());
    obstacles = [];
    score = 0;
    gameSpeed = gameSettings.initialSpeed;
    jumping = false;
    jumpHeight = 0;
    jumpVelocity = 0;
    steve.style.transform = "translateY(0px)";
    scoreDisplay.textContent = score;
    message.textContent = "";
    startBtn.textContent = "RESTART";
    gameRunning = true;
    spawnObstacle();
    gameLoop();
}
// STEVE JUMP
function jump() {
    if (!gameRunning || jumping) return;
    jumping = true;
    jumpVelocity = 15;}
// CREATE ZOMBIE OR CREEPER
function spawnObstacle() {
    if (!gameRunning) return;
    const obstacle = document.createElement("div");
    const enemyType = Math.random() < 0.5 ? "zombie" : "creeper";
    obstacle.classList.add("obstacle", enemyType);
obstacle.innerHTML = `
    <div class="enemy-head"></div>
    <div class="enemy-body"></div>
    <div class="enemy-legs">
        <span></span>
        <span></span>
    </div>
`;
obstacle.style.left = gameArea.clientWidth + "px";
    gameArea.appendChild(obstacle);
    obstacles.push({
        element: obstacle,
        scored: false
    });

    let delay = Math.max(900, 1800 - score * 2);

    obstacleTimer = setTimeout(spawnObstacle, delay);
}
// MAIN GAME LOOP
function gameLoop() {
    if (!gameRunning) return;
    // JUMP MOVEMENT
    if (jumping) {
        jumpHeight += jumpVelocity;
        jumpVelocity -= 0.7;
        if (jumpHeight <= 0) {
            jumpHeight = 0;
            jumpVelocity = 0;
            jumping = false;
        }
        steve.style.transform = `translateY(-${jumpHeight}px)`;
    }
    // MOVE OBSTACLES
    obstacles.forEach((obstacle, index) => {
        let currentLeft = parseFloat(
            obstacle.element.style.left
        );
        currentLeft -= gameSpeed;
        obstacle.element.style.left = currentLeft + "px";
        // SCORE
        if (currentLeft < -obstacle.element.offsetWidth) {
            if (!obstacle.scored) {
                score += gameSettings.pointsPerEnemy;
                scoreDisplay.textContent = score;
                obstacle.scored = true;

                if (score % 100 === 0) {
                    gameSpeed += gameSettings.speedIncrease;
                }
            }

            obstacle.element.remove();
            obstacles.splice(index, 1);
            return;
        }

        // COLLISION DETECTION
        const steveRect = steve.getBoundingClientRect();
        const enemyRect = obstacle.element.getBoundingClientRect();

        if (
            steveRect.right > enemyRect.left + 5 &&
            steveRect.left < enemyRect.right - 5 &&
            steveRect.bottom > enemyRect.top + 5 &&
            steveRect.top < enemyRect.bottom - 5
        ) {
            endGame();
        }
    });

    if (gameRunning) {
        animationFrame = requestAnimationFrame(gameLoop);
    }
}

// GAME OVER
function endGame() {
    gameRunning = false;

    clearTimeout(obstacleTimer);
    cancelAnimationFrame(animationFrame);

    message.textContent = "GAME OVER! Final Score: " + score;
    startBtn.textContent = "PLAY AGAIN";
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", function(event) {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();

        if (!gameRunning) {
            startGame();
        } else {
            jump();
        }
    }
});
// START / RESTART BUTTON
startBtn.addEventListener("click", startGame);
// MOBILE TOUCH CONTROL
gameArea.addEventListener("touchstart", function(event) {
    event.preventDefault();
    if (!gameRunning) {
        startGame();
    } else {
        jump();
    }
}, { passive: false });