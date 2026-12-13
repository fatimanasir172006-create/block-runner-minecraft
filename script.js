// GET HTML ELEMENTS

const steve = document.getElementById("dino");
const gameArea = document.getElementById("game-area");
const startBtn = document.getElementById("start-btn");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("game-message");

// GAME VARIABLES

let score = 0;
let gameRunning = false;
let jumping = false;
let obstacles = [];
let gameSpeed = 5;
let obstacleTimer;
let animationFrame;
let jumpHeight = 0;
let jumpVelocity = 0;

// START GAME

function startGame() {

    if (gameRunning) return;

    obstacles.forEach(obstacle => obstacle.remove());
    obstacles = [];

    score = 0;
    gameSpeed = 5;
    jumping = false;
    jumpHeight = 0;
    jumpVelocity = 0;

    steve.style.bottom = "48px";
    scoreDisplay.textContent = "00000";

    message.style.display = "none";
    startBtn.textContent = "RESTART";

    gameRunning = true;

    spawnObstacle();
    gameLoop();

}

// JUMP FUNCTION

function jump() {

    if (!gameRunning || jumping) return;

    jumping = true;
    jumpVelocity = 15;

}

// CREATE ZOMBIE OR CREEPER

function spawnObstacle() {

    if (!gameRunning) return;

    const enemy = document.createElement("div");

    const type = Math.random() < 0.5 ? "zombie" : "creeper";

    enemy.classList.add("obstacle", type);

    enemy.innerHTML = `
        <div class="enemy-head"></div>
        <div class="enemy-body"></div>
        <div class="enemy-legs">
            <span></span>
            <span></span>
        </div>
    `;

    enemy.style.left = gameArea.clientWidth + "px";

    gameArea.appendChild(enemy);

    obstacles.push(enemy);

    const delay = Math.max(900, 1800 - score * 5);

    obstacleTimer = setTimeout(spawnObstacle, delay);

}

// GAME LOOP

function gameLoop() {

    if (!gameRunning) return;

    // STEVE JUMPING

    if (jumping) {

        jumpHeight += jumpVelocity;
        jumpVelocity -= 0.8;

        if (jumpHeight <= 0) {
            jumpHeight = 0;
            jumping = false;
        }

        steve.style.bottom = (48 + jumpHeight) + "px";

    }

    // MOVE ENEMIES

    obstacles.forEach((enemy, index) => {

        let position = parseFloat(enemy.style.left);

        position -= gameSpeed;

        enemy.style.left = position + "px";

        // REMOVE ENEMIES AFTER THEY PASS

        if (position < -50) {

            enemy.remove();
            obstacles.splice(index, 1);

            score+=20;
            scoreDisplay.textContent =
                String(score).padStart(5, "0");

            if (score % 5 === 0) {
                gameSpeed += 0.5;
            }

        }

        // COLLISION DETECTION

        const steveRect = steve.getBoundingClientRect();
        const enemyRect = enemy.getBoundingClientRect();

        if (
            steveRect.right - 10 > enemyRect.left + 5 &&
            steveRect.left + 10 < enemyRect.right - 5 &&
            steveRect.bottom - 5 > enemyRect.top + 5 &&
            steveRect.top + 5 < enemyRect.bottom - 5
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

    message.style.display = "block";

    message.innerHTML = `
        <h2>GAME OVER!</h2>
        <p>Steve's adventure has ended.</p>
        <p>Your Score: ${score}</p>
    `;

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

// BUTTON CONTROL

startBtn.addEventListener("click", startGame);

// MOBILE TOUCH CONTROL

gameArea.addEventListener("touchstart", function(event) {

    event.preventDefault();
    jump();

}, { passive: false });