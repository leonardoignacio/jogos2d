const board = document.getElementById('game-board');
const statusText = document.getElementById('status-text');
const winningLine = document.getElementById('winning-line');

let currentPlayer = 'X';
let gameActive = true;
let gameState = ["", "", "", "", "", "", "", "", ""];

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function initGame() {
    createBoard();
    updateStatus();
}

function createBoard() {
    board.innerHTML = '';
    gameState.forEach((cell, index) => {
        const cellElement = document.createElement('div');
        cellElement.classList.add(
            'w-20', 'h-20', 'sm:w-24', 'sm:h-24', 
            'bg-slate-800', 'rounded-lg', 'flex', 
            'items-center', 'justify-center', 
            'text-4xl', 'sm:text-5xl', 'font-bold', 
            'cursor-pointer', 'cell', 'border', 'border-slate-700'
        );
        cellElement.setAttribute('data-index', index);
        cellElement.addEventListener('click', handleCellClick);
        board.appendChild(cellElement);
    });
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    
    // Cor diferente para X e O
    if(currentPlayer === 'X') {
        clickedCell.classList.add('text-blue-400');
    } else {
        clickedCell.classList.add('text-pink-400');
    }
}

function handleResultValidation() {
    let roundWon = false;
    let winCondition = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const condition = winningConditions[i];
        let a = gameState[condition[0]];
        let b = gameState[condition[1]];
        let c = gameState[condition[2]];

        if (a === '' || b === '' || c === '') {
            continue;
        }

        if (a === b && b === c) {
            roundWon = true;
            winCondition = condition;
            break;
        }
    }

    if (roundWon) {
        statusText.innerHTML = `Vitória do <span class="${currentPlayer === 'X' ? 'text-blue-400' : 'text-pink-400'}">${currentPlayer}</span>! 🎉`;
        gameActive = false;
        highlightWinningCells(winCondition);
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusText.innerText = 'Empate! 🤝';
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatus();
}

function updateStatus() {
    statusText.innerHTML = `Vez do Jogador: <span class="${currentPlayer === 'X' ? 'text-blue-400' : 'text-pink-400'}">${currentPlayer}</span>`;
}

function highlightWinningCells(indices) {
    const cells = document.querySelectorAll('.cell');
    indices.forEach(index => {
        cells[index].classList.add('winning-cell', 'scale-105');
    });
}

function resetGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    winningLine.classList.add('hidden');
    createBoard();
    updateStatus();
}

// Inicia o jogo
initGame();
