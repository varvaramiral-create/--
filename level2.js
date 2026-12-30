let board = [];
let selected = null;
let validMoves = [];
let playerTurn = true;
const pieceSymbols = {
    'wK': '♔', 'wQ': '♕', 'wR': '♖', 'wB': '♗', 'wN': '♘', 'wP': '♙',
    'bK': '♚', 'bQ': '♛', 'bR': '♜', 'bB': '♝', 'bN': '♞', 'bP': '♟'
};

function startLevel2() {
    currentLevel = 2;
    document.getElementById('panel-2').style.display = 'block';
    document.getElementById('level-title').innerText = 'Этап 2 из 3';
    document.getElementById('level-task').innerText = 'Шахматы';
    initChess();
}

function initChess() {
    board = [
        ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
        ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
        ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
    ];
    selected = null;
    validMoves = [];
    playerTurn = true;
    document.getElementById('chess-hint').innerText = 'Твой ход: сруби чёрного короля';
    renderChess();
}

function getMoves(r, c, b) {
    const p = b[r][c];
    if (!p) return [];
    const isW = p.startsWith('w');
    const type = p[1];
    const moves = [];

    function addIfValid(nr, nc) {
        if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
        const t = b[nr][nc];
        if (!t) { moves.push([nr, nc]); return true; }
        if (t.startsWith('w') !== isW) moves.push([nr, nc]);
        return false;
    }

    function slide(dirs) {
        for (const [dr, dc] of dirs) {
            let nr = r + dr, nc = c + dc;
            while (addIfValid(nr, nc)) { nr += dr; nc += dc; }
        }
    }

    if (type === 'K') {
        for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++)
                if (dr !== 0 || dc !== 0) addIfValid(r + dr, c + dc);
    } else if (type === 'R') {
        slide([[1,0], [-1,0], [0,1], [0,-1]]);
    } else if (type === 'B') {
        slide([[1,1], [1,-1], [-1,1], [-1,-1]]);
    } else if (type === 'Q') {
        slide([[1,0], [-1,0], [0,1], [0,-1], [1,1], [1,-1], [-1,1], [-1,-1]]);
    } else if (type === 'N') {
        const jumps = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
        for (const [dr, dc] of jumps) addIfValid(r + dr, c + dc);
    } else if (type === 'P') {
        const dir = isW ? -1 : 1;
        const startRow = isW ? 6 : 1;
        if (r + dir >= 0 && r + dir < 8 && !b[r + dir][c]) {
            moves.push([r + dir, c]);
            if (r === startRow && !b[r + 2 * dir][c]) moves.push([r + 2 * dir, c]);
        }
        for (const dc of [-1, 1]) {
            const nr = r + dir, nc = c + dc;
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] && b[nr][nc].startsWith('w') !== isW) {
                moves.push([nr, nc]);
            }
        }
    }
    return moves;
}
function renderChess() {
    const container = document.getElementById('chess-board');
    container.innerHTML = '';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
            if (selected && selected[0] === r && selected[1] === c) cell.classList.add('selected');
            if (validMoves.some(function(m) { return m[0] === r && m[1] === c; })) cell.classList.add('valid');

            const p = board[r][c];
            if (p) {
                const span = document.createElement('span');
                span.className = p.startsWith('w') ? 'piece-white' : 'piece-black';
                span.innerText = pieceSymbols[p];
                cell.appendChild(span);
            }
            cell.onclick = function() { onCellClick(r, c); };
            container.appendChild(cell);
        }
    }
}

function onCellClick(r, c) {
    if (!playerTurn || currentLevel !== 2) return;
    const p = board[r][c];

    if (selected && validMoves.some(function(m) { return m[0] === r && m[1] === c; })) {
        const captured = board[r][c];
        board[r][c] = board[selected[0]][selected[1]];
        board[selected[0]][selected[1]] = null;
        if (board[r][c] === 'wP' && r === 0) board[r][c] = 'wQ';
        selected = null;
        validMoves = [];
        renderChess();

        if (captured === 'bK') {
            currentLevel = 2.5;
            setTimeout(function() {
                document.getElementById('panel-2').style.display = 'none';
                showModal('Победа в шахматах', 'Чёрный король повержен. Впереди симулятор эволюции.', 'К этапу 3');
            }, 400);
            return;
        }
        playerTurn = false;
        document.getElementById('chess-hint').innerText = 'Ход соперника...';
        setTimeout(botChessMove, 400);
        return;
    }

    if (p && p.startsWith('w')) {
        selected = [r, c];
        validMoves = getMoves(r, c, board);
        renderChess();
    }
}

function botChessMove() {
    const allMoves = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] && board[r][c].startsWith('b')) {
                getMoves(r, c, board).forEach(function(m) { allMoves.push({ from: [r, c], to: m }); });
            }
        }
    }
    if (allMoves.length === 0) { initChess(); return; }
    const captureMove = allMoves.find(function(m) { return board[m.to[0]][m.to[1]] && board[m.to[0]][m.to[1]].startsWith('w'); });
    const chosen = captureMove || allMoves[Math.floor(Math.random() * allMoves.length)];
    const captured = board[chosen.to[0]][chosen.to[1]];

    board[chosen.to[0]][chosen.to[1]] = board[chosen.from[0]][chosen.from[1]];
    board[chosen.from[0]][chosen.from[1]] = null;
    if (board[chosen.to[0]][chosen.to[1]] === 'bP' && chosen.to[0] === 7) board[chosen.to[0]][chosen.to[1]] = 'bQ';
    renderChess();

    if (captured === 'wK') {
        document.getElementById('chess-hint').innerText = 'Твоего короля срубили. Пробуем заново...';
        setTimeout(initChess, 1000);
        return;
    }
    playerTurn = true;
    document.getElementById('chess-hint').innerText = 'Твой ход: сруби чёрного короля';
}
