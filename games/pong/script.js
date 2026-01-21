const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const playerScoreEl = document.getElementById('player-score');
const cpuScoreEl = document.getElementById('cpu-score');

// Configurações
const paddleWidth = 10;
const paddleHeight = 80;
const ballSize = 10;
let aiSpeed = 4; // Velocidade da CPU

// Estado
let gameRunning = false;
let playerScore = 0;
let cpuScore = 0;

// Objetos
const player = {
    x: 0,
    y: canvas.height / 2 - paddleHeight / 2,
    score: 0
};

const computer = {
    x: canvas.width - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    score: 0
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    velocityX: 5,
    velocityY: 5,
    speed: 7
};

// Controles
canvas.addEventListener('mousemove', movePaddle);
canvas.addEventListener('touchmove', movePaddleTouch);
startScreen.addEventListener('click', startGame);

function startGame() {
    if (gameRunning) return;
    gameRunning = true;
    startScreen.classList.add('hidden');
    resetBall();
    loop();
}

function movePaddle(evt) {
    if (!gameRunning) return;
    let rect = canvas.getBoundingClientRect();
    player.y = evt.clientY - rect.top - paddleHeight / 2;

    // Limites
    if (player.y < 0) player.y = 0;
    if (player.y + paddleHeight > canvas.height) player.y = canvas.height - paddleHeight;
}

function movePaddleTouch(evt) {
    if (!gameRunning) return;
    evt.preventDefault();
    let rect = canvas.getBoundingClientRect();
    let touch = evt.touches[0];
    player.y = touch.clientY - rect.top - paddleHeight / 2;

    // Limites
    if (player.y < 0) player.y = 0;
    if (player.y + paddleHeight > canvas.height) player.y = canvas.height - paddleHeight;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 7;
    ball.velocityX = -ball.velocityX; // Inverte direção

    // Normaliza velocidade
    const direction = ball.velocityX > 0 ? 1 : -1;
    ball.velocityX = direction * ball.speed;
    ball.velocityY = 5;
}

function update() {
    // Movimento da bola
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Colisão com teto e chão
    if (ball.y + ballSize > canvas.height || ball.y - ballSize < 0) {
        ball.velocityY = -ball.velocityY;
    }

    // Colisão com raquetes
    let paddle = (ball.x < canvas.width / 2) ? player : computer;

    if (collision(ball, paddle)) {
        // Ponto de colisão normalizado (-1 a 1)
        let collidePoint = (ball.y - (paddle.y + paddleHeight / 2));
        collidePoint = collidePoint / (paddleHeight / 2);

        let angleRad = (Math.PI / 4) * collidePoint;

        // Direção
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;

        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);

        ball.speed += 0.2; // Aumenta velocidade gradualmente
    }

    // IA Computador
    let computerLevel = 0.1; // Delay de reação simples
    let targetPos = ball.y - paddleHeight / 2;
    // Adiciona erro humano simples
    if (Math.random() < 0.2) targetPos += (Math.random() - 0.5) * 50;

    computer.y += (targetPos - computer.y) * 0.1;

    // Limites CPU
    if (computer.y < 0) computer.y = 0;
    if (computer.y + paddleHeight > canvas.height) computer.y = canvas.height - paddleHeight;

    // Pontuação
    if (ball.x - ballSize < 0) {
        cpuScore++;
        cpuScoreEl.innerText = cpuScore;
        checkWin();
        resetBall();
    } else if (ball.x + ballSize > canvas.width) {
        playerScore++;
        playerScoreEl.innerText = playerScore;
        checkWin();
        resetBall();
    }
}

function collision(b, p) {
    p.top = p.y;
    p.bottom = p.y + paddleHeight;
    p.left = p.x;
    p.right = p.x + paddleWidth;

    b.top = b.y - ballSize;
    b.bottom = b.y + ballSize;
    b.left = b.x - ballSize;
    b.right = b.x + ballSize;

    // Se player (esquerda), verifica lado direito da raquete. Se CPU (direita), lado esquerdo.
    // Simplificado para AABB
    if (b.x < canvas.width / 2) {
        return b.right > p.left && b.top < p.bottom && b.bottom > p.top && b.left < p.right;
    } else {
        return b.left < p.right && b.top < p.bottom && b.bottom > p.top && b.right > p.left;
    }
}

function checkWin() {
    if (playerScore >= 5 || cpuScore >= 5) {
        gameRunning = false;
        startScreen.classList.remove('hidden');
        startScreen.innerHTML = `
            <p class="text-white text-3xl font-bold mb-4">${playerScore >= 5 ? "Você Venceu! 🎉" : "CPU Venceu 🤖"}</p>
            <p class="text-slate-300 text-sm mb-4">Placar: ${playerScore} - ${cpuScore}</p>
            <button class="bg-brand-600 px-4 py-2 rounded text-white" onclick="location.reload()">Jogar Novamente</button>
        `;
    }
}

function draw() {
    // Fundo
    ctx.fillStyle = "#0f172a"; // Slate 900
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Linha central
    drawNet();

    // Raquetes
    drawRect(player.x, player.y, paddleWidth, paddleHeight, "#60a5fa"); // Blue 400
    drawRect(computer.x, computer.y, paddleWidth, paddleHeight, "#f472b6"); // Pink 400

    // Bola
    drawArc(ball.x, ball.y, ballSize, "#ffffff");
}

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 15) {
        drawRect(canvas.width / 2 - 1, i, 2, 10, "rgba(255, 255, 255, 0.1)");
    }
}

function drawArc(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();
}

function loop() {
    if (!gameRunning) return;
    update();
    draw();
    requestAnimationFrame(loop);
}

// Render inicial
draw();
