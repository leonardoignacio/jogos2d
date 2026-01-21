const towers = [
    document.getElementById('tower-0'),
    document.getElementById('tower-1'),
    document.getElementById('tower-2')
];
const towerContainers = document.querySelectorAll('.tower-container');
const moveCountEl = document.getElementById('move-count');
const minMovesEl = document.getElementById('min-moves');
const diskSelect = document.getElementById('disk-select');
const winMessage = document.getElementById('win-message');

let gameState = [[], [], []];
let selectedTowerIndex = null;
let moves = 0;
let numDisks = 5; // Default alterado para 5

// Cores para os discos (do menor para o maior ou vice-versa, mapearemos pelo índice/tamanho)
const diskColors = [
    'from-red-500',
    'from-orange-500',
    'from-amber-500',
    'from-yellow-500',
    'from-lime-500',
    'from-green-500',
    'from-emerald-500',
    'from-teal-500'
];

function startGame() {
    numDisks = parseInt(diskSelect.value);
    moves = 0;
    selectedTowerIndex = null;
    gameState = [[], [], []];
    moveCountEl.innerText = moves;
    minMovesEl.innerText = Math.pow(2, numDisks) - 1;
    winMessage.classList.add('hidden');

    // Preenche Torre 0 (Base é o número maior)
    // Se queremos o maior embaixo e renderizamos flex-col-reverse (css), o primeiro filho é a base.
    // O array gameState empilha [5, 4, 3, 2, 1] onde 1 é o topo?
    // Normal de stack: push coloca no topo.
    // [Maior, ..., Menor] -> O Menor é o topo (último elemento).
    // Então vamos inserir na ordem: Maior na base (índice 0).
    // Isso, gameState[0] = [5, 4, 3, 2, 1]

    for (let i = numDisks; i >= 1; i--) {
        gameState[0].push(i);
    }

    renderGame();
    updateSelectionVisuals();
}

function renderGame() {
    towers.forEach((towerEl, towerIndex) => {
        towerEl.innerHTML = '';

        // Renderizar: 
        // Se usarmos flex-col (padrão top-down), o primeiro elemento fica no topo.
        // Se a torre é [5, 4, 3, 2, 1] (onde 1 é o topo que sai com pop), 
        // queremos que visualmente o 5 fique na base.
        // Se usarmos flex-col-reverse, o primeiro filho fica na base.
        // Então iterar o array normal e appendChild deve funcionar com flex-col-reverse.

        gameState[towerIndex].forEach(diskSize => {
            const disk = document.createElement('div');

            // Cor baseada no tamanho
            const colorClass = diskColors[(diskSize - 1) % diskColors.length];

            disk.classList.add(
                'disk', 'h-6', 'md:h-8', 'rounded-full',
                'bg-gradient-to-r', colorClass, 'to-white/20',
                'shadow-lg', 'border', 'border-white/20', 'z-10'
            );

            // Largura
            let widthPercent = 30 + (diskSize / numDisks) * 60;
            disk.style.width = `${widthPercent}%`;

            towerEl.appendChild(disk);
        });

        // Garantir classe correta no HTML
        towerEl.classList.add('flex', 'flex-col-reverse', 'items-center', 'justify-start');
        // justify-start em col-reverse joga itens para baixo? Testar mentalmente:
        // col-reverse inverte eixo Y. Start é em baixo.
    });
}

function clickTower(towerIndex) {
    if (selectedTowerIndex === null) {
        if (gameState[towerIndex].length > 0) {
            selectedTowerIndex = towerIndex;
        }
    } else {
        if (selectedTowerIndex === towerIndex) {
            selectedTowerIndex = null;
        } else {
            attemptMove(selectedTowerIndex, towerIndex);
            selectedTowerIndex = null;
        }
    }
    updateSelectionVisuals();
}

function attemptMove(fromIdx, toIdx) {
    const fromTower = gameState[fromIdx];
    const toTower = gameState[toIdx];

    if (fromTower.length === 0) return;

    const diskToMove = fromTower[fromTower.length - 1]; // Topo
    const targetTop = toTower.length > 0 ? toTower[toTower.length - 1] : 999;

    if (diskToMove < targetTop) {
        toTower.push(fromTower.pop());
        moves++;
        moveCountEl.innerText = moves;
        renderGame();
        checkWin();
    } else {
        // Feedback visual de erro (shake?)
        const fromTowerEl = document.getElementById(`tower-${fromIdx}`);
        if (fromTowerEl.lastElementChild) {
            fromTowerEl.lastElementChild.classList.add('animate-ping');
            setTimeout(() => fromTowerEl.lastElementChild.classList.remove('animate-ping'), 500);
        }
    }
}

function updateSelectionVisuals() {
    towerContainers.forEach((container, idx) => {
        if (idx === selectedTowerIndex) {
            container.classList.add('selected-tower');
            const towerEl = document.getElementById(`tower-${idx}`);
            if (towerEl.lastElementChild) {
                // Levitar o ultimo filho (que visualmente está no topo, o DOM é col-reverse)
                towerEl.lastElementChild.classList.add('-translate-y-4');
            }
        } else {
            container.classList.remove('selected-tower');
        }
    });
}

function checkWin() {
    if (gameState[2].length === numDisks) {
        setTimeout(() => {
            winMessage.classList.remove('hidden');
        }, 300);
    }
}

// Inicializa evento de select
diskSelect.addEventListener('change', startGame);

startGame();
