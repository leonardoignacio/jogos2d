const wordDisplay = document.getElementById('word-display');
const keyboardDiv = document.getElementById('keyboard');
const messageArea = document.getElementById('message-area');
const gameControls = document.getElementById('game-controls');
const hintElement = document.getElementById('hint-text'); // Novo elemento

// Partes do boneco
const bodyParts = [
    'part-head', 'part-body', 'part-arm-l', 'part-arm-r', 'part-leg-l', 'part-leg-r'
];

// Lista de Palavras com Dicas
const wordsData = [
    { word: "JAVASCRIPT", hint: "Linguagem de programação web" },
    { word: "HTML", hint: "Estrutura da página web" },
    { word: "CSS", hint: "Estilização de páginas" },
    { word: "COMPUTADOR", hint: "Máquina eletrônica" },
    { word: "INTERNET", hint: "Rede mundial" },
    { word: "PROGRAMADOR", hint: "Profissional que escreve código" },
    { word: "TECLADO", hint: "Periférico de entrada de texto" },
    { word: "MOUSE", hint: "Periférico apontador" },
    { word: "MONITOR", hint: "Tela do computador" },
    { word: "BRASIL", hint: "País sul-americano" },
    { word: "FUTEBOL", hint: "Esporte popular no Brasil" },
    { word: "FLORESTA", hint: "Ecossistema com muitas árvores" },
    { word: "GALAXIA", hint: "Conjunto de estrelas" },
    { word: "ROBO", hint: "Máquina autômata" },
    { word: "OCEANO", hint: "Grande massa de água salgada" }
];

let selectedWordObj = null;
let selectedWord = "";
let guessedLetters = [];
let wrongGuesses = 0;
let gameActive = true;

function initGame() {
    // Reset estado
    gameActive = true;
    guessedLetters = [];
    wrongGuesses = 0;
    messageArea.innerText = "";
    gameControls.classList.add('hidden');

    // Reset Boneco
    bodyParts.forEach(id => document.getElementById(id).classList.add('hidden'));

    // Escolhe palavra
    selectedWordObj = wordsData[Math.floor(Math.random() * wordsData.length)];
    selectedWord = selectedWordObj.word;

    // Atualiza Dica
    if (hintElement) hintElement.innerText = `Dica: ${selectedWordObj.hint}`;

    renderWord();
    renderKeyboard();
}

function renderWord() {
    wordDisplay.innerHTML = '';
    const wordArray = selectedWord.split('');

    let allGuessed = true;

    wordArray.forEach(letter => {
        const letterSpan = document.createElement('span');
        letterSpan.classList.add('border-b-2', 'border-slate-500', 'px-2', 'min-w-[30px]', 'text-center');

        if (guessedLetters.includes(letter)) {
            letterSpan.innerText = letter;
        } else {
            letterSpan.innerText = '';
            allGuessed = false;
        }
        wordDisplay.appendChild(letterSpan);
    });

    if (allGuessed) {
        endGame(true);
    }
}

function renderKeyboard() {
    keyboardDiv.innerHTML = '';
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZÇ";

    alphabet.split('').forEach(letter => {
        const btn = document.createElement('button');
        btn.innerText = letter;
        btn.classList.add(
            'bg-slate-800', 'text-slate-200', 'font-bold',
            'p-3', 'rounded-lg', 'border', 'border-slate-700',
            'active:scale-95', 'transition-all', 'hover:bg-slate-700',
            'touch-manipulation'
        );

        if (guessedLetters.includes(letter)) {
            btn.disabled = true;
            btn.classList.add('opacity-40', 'cursor-not-allowed');
            if (selectedWord.includes(letter)) {
                btn.classList.add('bg-green-900', 'border-green-700', 'text-green-200');
            } else {
                btn.classList.add('bg-red-900', 'border-red-700', 'text-red-200');
            }
        } else {
            btn.onclick = () => handleGuess(letter);
        }

        keyboardDiv.appendChild(btn);
    });
}

function handleGuess(letter) {
    if (!gameActive || guessedLetters.includes(letter)) return;

    guessedLetters.push(letter);

    if (!selectedWord.includes(letter)) {
        wrongGuesses++;
        updateHangman();
    }

    renderWord();
    renderKeyboard();
}

function updateHangman() {
    if (wrongGuesses > 0 && wrongGuesses <= bodyParts.length) {
        const partId = bodyParts[wrongGuesses - 1];
        document.getElementById(partId).classList.remove('hidden');
    }

    if (wrongGuesses >= bodyParts.length) {
        endGame(false);
    }
}

function endGame(win) {
    gameActive = false;
    if (win) {
        messageArea.innerText = "Parabéns! Você venceu! 🎉";
        messageArea.className = "mt-4 text-center h-6 text-sm font-bold text-green-400 animate-bounce";
    } else {
        messageArea.innerText = `Game Over! A palavra era: ${selectedWord}`;
        messageArea.className = "mt-4 text-center h-6 text-sm font-bold text-red-400";
        renderWordReveal();
    }
    gameControls.classList.remove('hidden');
}

function renderWordReveal() {
    const spans = wordDisplay.querySelectorAll('span');
    selectedWord.split('').forEach((letter, index) => {
        if (spans[index].innerText === '') {
            spans[index].innerText = letter;
            spans[index].classList.add('text-red-400');
        }
    });
}

initGame();
