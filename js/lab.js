/* ============================================================
   Live Tic-Tac-Toe specimen for the dossier
   Hard = full minimax. Chill = random. No frameworks.
   ============================================================ */

const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function outcome(board) {
    for (const line of LINES) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[b] === board[c]) {
            return { winner: board[a], line };
        }
    }
    if (board.every(Boolean)) return { winner: 'draw', line: [] };
    return null;
}

function minimax(board, depth, maximising) {
    const state = outcome(board);
    if (state) {
        if (state.winner === 'O') return 10 - depth;
        if (state.winner === 'X') return depth - 10;
        return 0;
    }

    let best = maximising ? -Infinity : Infinity;
    for (let i = 0; i < 9; i += 1) {
        if (board[i]) continue;
        board[i] = maximising ? 'O' : 'X';
        const score = minimax(board, depth + 1, !maximising);
        board[i] = '';
        best = maximising ? Math.max(best, score) : Math.min(best, score);
    }
    return best;
}

function hardMove(board) {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i += 1) {
        if (board[i]) continue;
        board[i] = 'O';
        const score = minimax(board, 0, false);
        board[i] = '';
        if (score > bestScore) {
            bestScore = score;
            move = i;
        }
    }
    return move;
}

function randomMove(board) {
    const empty = board.map((cell, index) => (cell ? -1 : index)).filter((index) => index >= 0);
    return empty[Math.floor(Math.random() * empty.length)];
}

/**
 * Mount the game into a container. Safe to call again with fresh markup.
 * @param {HTMLElement} container
 */
export function mountTicTacToe(container) {
    if (!container) return;

    const boardEl = container.querySelector('[data-ttt-board]');
    const statusEl = container.querySelector('[data-ttt-status]');
    const scoreEl = container.querySelector('[data-ttt-score]');
    const resetEl = container.querySelector('[data-ttt-reset]');
    const modeEl = container.querySelector('[data-ttt-modes]');
    if (!boardEl) return;

    const game = {
        board: Array(9).fill(''),
        turn: 'X',
        over: false,
        mode: 'hard',
        wins: 0,
        draws: 0,
        losses: 0,
        pending: null
    };

    function setStatus(text) {
        if (statusEl) statusEl.textContent = text;
    }

    function setScore() {
        if (scoreEl) {
            scoreEl.innerHTML = 'You <b>' + game.wins + '</b> · Draw <b>' + game.draws +
                '</b> · AI <b>' + game.losses + '</b>';
        }
    }

    function render(winLine = []) {
        boardEl.innerHTML = game.board.map((value, index) => {
            const classes = ['ttt-cell'];
            if (value === 'X') classes.push('is-x');
            if (value === 'O') classes.push('is-o');
            if (winLine.includes(index)) classes.push('is-win');
            if (value || game.over || game.turn !== 'X') classes.push('is-locked');
            const label = value ? 'Cell ' + (index + 1) + ', ' + value :
                'Cell ' + (index + 1) + ', empty';
            return '<button type="button" class="' + classes.join(' ') + '" data-cell="' + index +
                '" aria-label="' + label + '">' + (value || '') + '</button>';
        }).join('');
    }

    function finish(state) {
        game.over = true;
        render(state.line);

        if (state.winner === 'X') {
            game.wins += 1;
            setStatus('You won. Respect — hard mode is meant to be unbeatable.');
        } else if (state.winner === 'O') {
            game.losses += 1;
            setStatus('The machine won. It says “gg”, which is rude.');
        } else {
            game.draws += 1;
            setStatus('A draw. The most diplomatic outcome.');
        }
        setScore();
    }

    function aiTurn() {
        if (!boardEl.isConnected || game.over) return;
        const move = game.mode === 'hard' ? hardMove(game.board) : randomMove(game.board);
        if (move === undefined || move < 0) return;

        game.board[move] = 'O';
        game.turn = 'X';
        const state = outcome(game.board);
        if (state) {
            finish(state);
        } else {
            setStatus('Your move — you are X.');
            render();
        }
    }

    function playerMove(index) {
        if (game.over || game.turn !== 'X' || game.board[index]) return;

        game.board[index] = 'X';
        const state = outcome(game.board);
        if (state) {
            finish(state);
            return;
        }

        game.turn = 'O';
        setStatus('Calculating…');
        render();
        window.clearTimeout(game.pending);
        game.pending = window.setTimeout(aiTurn, 280);
    }

    function reset() {
        window.clearTimeout(game.pending);
        game.board = Array(9).fill('');
        game.turn = 'X';
        game.over = false;
        setStatus('Your move — you are X.');
        render();
    }

    boardEl.addEventListener('click', (event) => {
        const cell = event.target.closest('[data-cell]');
        if (!cell) return;
        playerMove(Number(cell.getAttribute('data-cell')));
    });

    if (resetEl) resetEl.addEventListener('click', reset);

    if (modeEl) {
        modeEl.addEventListener('click', (event) => {
            const button = event.target.closest('[data-mode]');
            if (!button) return;
            game.mode = button.getAttribute('data-mode');
            Array.from(modeEl.querySelectorAll('[data-mode]')).forEach((item) => {
                item.classList.toggle('is-active', item === button);
            });
            reset();
        });
    }

    setScore();
    reset();
}
