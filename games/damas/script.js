const boardElement = document.getElementById('checkers-board');
const turnText = document.getElementById('current-player-text');

// Estado do Jogo
// 0: Vazio, 1: Vermelho, 2: Preto, 3: Dama Vermelha, 4: Dama Preta
let board = [];
let turn = 1; // 1 = Red, 2 = Black
let selectedPiece = null; // {r, c}
let chainActive = false; // Bloqueia seleção de outras peças durante combo

function initGame() {
    createInitialBoard();
    renderBoard();
}

function createInitialBoard() {
    board = [];
    for (let r = 0; r < 8; r++) {
        let row = [];
        for (let c = 0; c < 8; c++) {
            if ((r + c) % 2 === 1) {
                if (r < 3) row.push(2); // Black
                else if (r > 4) row.push(1); // Red
                else row.push(0); // Empty
            } else {
                row.push(null); // Casa branca (inutilizável)
            }
        }
        board.push(row);
    }
    turn = 1;
    selectedPiece = null;
    chainActive = false;
    updateTurnIndicator();
}

function renderBoard() {
    boardElement.innerHTML = '';

    // Calcular movimentos válidos se tiver peça selecionada
    let validMoves = [];
    if (selectedPiece) {
        validMoves = getValidMoves(selectedPiece.r, selectedPiece.c);

        // Se estiver em combo, filtrar apenas movimentos de captura
        if (chainActive) {
            validMoves = validMoves.filter(m => m.capture);
        }
    }

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const cell = document.createElement('div');
            const isDark = (r + c) % 2 === 1;

            cell.classList.add('w-full', 'h-full', 'flex', 'items-center', 'justify-center');

            if (isDark) {
                cell.classList.add('bg-slate-600'); // boardDark

                // Verifica se é um movimento válido
                const moveParams = validMoves.find(m => m.r === r && m.c === c);
                if (moveParams) {
                    cell.classList.add('valid-move');
                    cell.onclick = () => executeMove(moveParams);
                }

                const pieceValue = board[r][c];
                if (pieceValue !== 0) {
                    const piece = document.createElement('div');
                    piece.classList.add(
                        'w-[70%]', 'h-[70%]', 'rounded-full',
                        'shadow-lg', 'checker-piece', 'cursor-pointer'
                    );

                    // Cores
                    if (pieceValue === 1 || pieceValue === 3) { // Red
                        piece.classList.add('bg-red-500', 'border-2', 'border-red-700');
                    } else { // Black
                        piece.classList.add('bg-slate-900', 'border-2', 'border-black');
                    }

                    // Dama
                    if (pieceValue === 3 || pieceValue === 4) {
                        piece.classList.add('flex', 'items-center', 'justify-center');
                        piece.innerHTML = '<span class="text-white text-lg md:text-xl font-bold">★</span>';
                    }

                    // Seleção
                    if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                        piece.classList.add('selected-piece');
                    }

                    // Click na peça
                    // Só pode selecionar se for a vez do jogador E não estiver em chain bloqueante (ou for a própria peça)
                    const isPlayerPiece = (turn === 1 && (pieceValue === 1 || pieceValue === 3)) ||
                        (turn === 2 && (pieceValue === 2 || pieceValue === 4));

                    if (isPlayerPiece) {
                        if (!chainActive) {
                            cell.onclick = () => selectPiece(r, c);
                        } else if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                            // Permitir clicar na própria peça durante chain (no-op visual)
                            cell.onclick = () => selectPiece(r, c);
                        }
                    }

                    cell.appendChild(piece);
                }
            } else {
                cell.classList.add('bg-slate-300'); // boardLight
            }
            boardElement.appendChild(cell);
        }
    }
}

function selectPiece(r, c) {
    if (chainActive) return; // Não permite deselecionar durante combo

    if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
        selectedPiece = null; // Deselect
    } else {
        selectedPiece = { r, c };
    }
    renderBoard();
}

function getValidMoves(r, c) {
    const moves = [];
    const piece = board[r][c];
    const isKing = piece === 3 || piece === 4;

    // Direções: Vermelho sobe (-1), Preto desce (+1). Dama ambos.
    const directions = [];
    if (piece === 1 || isKing) directions.push(-1);
    if (piece === 2 || isKing) directions.push(1);

    directions.forEach(dRow => {
        [-1, 1].forEach(dCol => { // Esquerda e Direita
            const targetR = r + dRow;
            const targetC = c + dCol;

            if (isValidPos(targetR, targetC)) {
                // Movimento Simples
                if (board[targetR][targetC] === 0) {
                    moves.push({ r: targetR, c: targetC });
                }
                // Captura
                else if (isEnemy(board[targetR][targetC], turn)) {
                    const jumpR = targetR + dRow;
                    const jumpC = targetC + dCol;
                    if (isValidPos(jumpR, jumpC) && board[jumpR][jumpC] === 0) {
                        moves.push({ r: jumpR, c: jumpC, capture: { r: targetR, c: targetC } });
                    }
                }
            }
        });
    });

    return moves;
}

function isValidPos(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function isEnemy(pieceVal, currentTurn) {
    if (currentTurn === 1) return pieceVal === 2 || pieceVal === 4;
    return pieceVal === 1 || pieceVal === 3;
}

function executeMove(move) {
    const { r, c, capture } = move;

    // Mover peça
    let pieceVal = board[selectedPiece.r][selectedPiece.c];
    board[selectedPiece.r][selectedPiece.c] = 0;
    board[r][c] = pieceVal;

    // Captura
    if (capture) {
        board[capture.r][capture.c] = 0;

        // Verificar se há mais capturas possíveis a partir da nova posição
        const moreMoves = getValidMoves(r, c);
        const canCaptureMore = moreMoves.some(m => m.capture);

        if (canCaptureMore) {
            // Forçar jogador a continuar com a mesma peça
            selectedPiece = { r, c };
            // Ficar no mesmo turno
            renderBoard();
            return;
        }
    }

    // Promoção a Dama
    if (turn === 1 && r === 0) board[r][c] = 3;
    if (turn === 2 && r === 7) board[r][c] = 4;

    // Concluir turno
    selectedPiece = null;
    turn = turn === 1 ? 2 : 1;
    updateTurnIndicator();
    renderBoard();
}

function updateTurnIndicator() {
    if (turn === 1) {
        turnText.innerText = "Vermelhas";
        turnText.className = "text-red-400";
    } else {
        turnText.innerText = "Pretas";
        turnText.className = "text-slate-900 bg-slate-200 px-1 rounded";
    }
}

function resetGame() {
    createInitialBoard();
    renderBoard();
}

initGame();
