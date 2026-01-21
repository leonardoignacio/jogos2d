const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');

// Configurações do Jogo
const gridSize = 20;
const tileCount = 20; // 400px / 20px = 20 tiles
let speed = 7;

// Estado do Jogo
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.innerText = highScore;

let velocityX = 0;
let velocityY = 0;
let headX = 10;
let headY = 10;
let snakeParts = [];
let tailLength = 2; // Começa pequeno

let appleX = 5;
let appleY = 5;

let gameRunning = false;
let gameLoopTimeout;

// Inputs
document.addEventListener('keydown', keyDown);
canvas.addEventListener('click', handleCanvasClick); // Controles touch simples/clique

// Mobile / Click Controls (Divide a tela em 4 setores triangulares é complexo, vamos simplificar para botões virtuais se precisarmos. 
// Por enquanto, clique no canvas foca o jogo)
// Adicionando suporte básico a touch (swipe)
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}, { passive: false });

document.addEventListener('touchend', e => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
}, { passive: false });

function drawGame() {
    if (!gameRunning) return;

    changeSnakePosition();
    let result = isGameOver();
    if (result) {
        return;
    }

    clearScreen();
    checkAppleCollision();
    drawApple();
    drawSnake();
    drawGrid(); // Opcional, pra estilo retrô
    drawScore();

    // Loop de Animação com controle de velocidade
    gameLoopTimeout = setTimeout(drawGame, 1000 / speed);
}

function isGameOver() {
    let gameOver = false;

    // Paredes não matam (loop) ou matam? Vamos fazer MATAR (clássico)
    // Se quiser loop: if (headX < 0) headX = tileCount - 1; ...
    // Regra clássica dura: Bater na parede = Morte
    if (headX < 0 || headX === tileCount || headY < 0 || headY === tileCount) {
        gameOver = true;
    }

    // Colisão com próprio corpo
    // Ignora as partes que acabaram de ser adicionadas (pequena tolerância no início)
    for (let i = 0; i < snakeParts.length; i++) {
        let part = snakeParts[i];
        if (part.x === headX && part.y === headY) {
            gameOver = true;
            break;
        }
    }

    if (gameOver) {
        showGameOver();
    }
    return gameOver;
}

function showGameOver() {
    gameRunning = false;
    gameOverScreen.classList.remove('hidden');
    finalScoreElement.innerText = score;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.innerText = highScore;
    }
}

function clearScreen() {
    ctx.fillStyle = '#0f172a'; // Slate 900
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    ctx.fillStyle = '#10b981'; // Emerald 500
    for (let i = 0; i < snakeParts.length; i++) {
        let part = snakeParts[i];

        // Efeito degradê simples
        if (i === snakeParts.length - 1) ctx.fillStyle = '#34d399'; // Cabeça mais clara

        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
    }

    snakeParts.push(new SnakePart(headX, headY));
    while (snakeParts.length > tailLength) {
        snakeParts.shift();
    }
}

class SnakePart {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
}

function changeSnakePosition() {
    headX = headX + velocityX;
    headY = headY + velocityY;
}

function drawApple() {
    ctx.fillStyle = '#ef4444'; // Red 500
    ctx.beginPath();
    let cx = appleX * gridSize + gridSize / 2;
    let cy = appleY * gridSize + gridSize / 2;
    let r = gridSize / 2 - 2;
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.fill();
}

function checkAppleCollision() {
    if (appleX === headX && appleY === headY) {
        appleX = Math.floor(Math.random() * tileCount);
        appleY = Math.floor(Math.random() * tileCount);
        tailLength++;
        score++;
        scoreElement.innerText = score;

        // Aumenta velocidade ligeiramente a cada 5 pontos
        if (score % 5 === 0) speed += 1;
    }
}

function drawScore() {
    // Score é HTML, não canvas, mas podemos desenhar no canvas se quisermos.
    // Usaremos HTML para acessibilidade.
}

function startToPlay() {
    if (!gameRunning) {
        resetGameVars();
        gameRunning = true;
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        velocityX = 1; // Começa movendo
        velocityY = 0;
        drawGame();
    }
}

function resetGameVars() {
    headX = 10;
    headY = 10;
    snakeParts = [];
    tailLength = 2;
    score = 0;
    speed = 7;
    scoreElement.innerText = score;
    appleX = 5;
    appleY = 5;
}

// Global reset function chamada pelo botão HTML
window.resetGame = function () {
    startToPlay();
}

function keyDown(event) {
    if (!gameRunning && (event.keyCode === 32 || event.keyCode >= 37 && event.keyCode <= 40)) {
        startToPlay();
    }

    // Previne scroll
    if ([32, 37, 38, 39, 40].indexOf(event.keyCode) > -1) {
        event.preventDefault();
    }

    // WASD ou Setas
    // Cima
    if (event.keyCode == 38 || event.keyCode == 87) {
        if (velocityY == 1) return; // Não pode voltar pra trás
        velocityX = 0;
        velocityY = -1;
    }
    // Baixo
    if (event.keyCode == 40 || event.keyCode == 83) {
        if (velocityY == -1) return;
        velocityX = 0;
        velocityY = 1;
    }
    // Esquerda
    if (event.keyCode == 37 || event.keyCode == 65) {
        if (velocityX == 1) return;
        velocityX = -1;
        velocityY = 0;
    }
    // Direita
    if (event.keyCode == 39 || event.keyCode == 68) {
        if (velocityX == -1) return;
        velocityX = 1;
        velocityY = 0;
    }
}

function handleSwipe(startX, startY, endX, endY) {
    if (!gameRunning) {
        startToPlay();
        return;
    }

    const diffX = endX - startX;
    const diffY = endY - startY;

    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal
        if (diffX > 0) { // Direita
            if (velocityX == -1) return;
            velocityX = 1; velocityY = 0;
        } else { // Esquerda
            if (velocityX == 1) return;
            velocityX = -1; velocityY = 0;
        }
    } else {
        // Vertical
        if (diffY > 0) { // Baixo
            if (velocityY == -1) return;
            velocityX = 0; velocityY = 1;
        } else { // Cima
            if (velocityY == 1) return;
            velocityX = 0; velocityY = -1;
        }
    }
}

function handleCanvasClick() {
    if (!gameRunning) startToPlay();
}

// Grid lines (opcional, deixar sutil)
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
}
