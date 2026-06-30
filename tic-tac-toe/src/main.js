import './style.css';

const BOARD_SIZE = 3;

const Gameboard = (() => {
  let board = Array.from({ length: BOARD_SIZE }, () =>
    new Array(BOARD_SIZE).fill(null)
  );

  const getBoard = () => board;

  const placeMark = (x, y, symbol) => {
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) {
      return { success: false, reason: 'Out of bounds' };
    }
    if (board[x][y] !== null) {
      return { success: false, reason: 'Cell occupied' };
    }
    board[x][y] = symbol;
    return { success: true };
  };

  const reset = () => {
    board = Array.from({ length: BOARD_SIZE }, () =>
      new Array(BOARD_SIZE).fill(null)
    );
  };

  const checkWinner = () => {
    // horizontal checking
    for (let i = 0; i < board.length; i++) {
      const [first, ...rest] = board[i];
      if (first === null) continue;
      if (rest.every((item) => item === first)) return first;
    }

    // vertical checking
    for (let i = 0; i < board.length; i++) {
      const col = board.map((item) => item[i]);
      const [first, ...rest] = col;
      if (first === null) continue;
      if (rest.every((item) => item === first)) {
        return first;
      }
    }

    // first diagonal checking
    const list = [];

    for (let i = 0; i < board.length; i++) {
      list.push(board[i][i]);
    }

    const [first, ...rest] = list;

    if (first !== null && rest.every((item) => item === first)) {
      return first;
    }

    // second diagonal checking
    const list2 = [];

    for (let i = 0; i < board.length; i++) {
      list2.push(board[i][board.length - 1 - i]);
    }

    const [first2, ...rest2] = list2;

    if (first2 !== null && rest2.every((item) => item === first2)) {
      return first2;
    }

    return null;
  };

  const checkTie = () =>
    board.every((row) => row.every((cell) => cell !== null));

  return {
    getBoard,
    placeMark,
    reset,
    checkWinner,
    checkTie,
  };
})();

const GameController = (() => {
  const players = [
    { name: 'Player 1', symbol: 'X' },
    { name: 'Player 2', symbol: 'O' },
  ];

  let gameOver = false;

  let activePlayerIndex = 0;

  const getActivePlayer = () => players[activePlayerIndex];

  const switchPlayer = () => {
    activePlayerIndex = activePlayerIndex === 0 ? 1 : 0;
  };

  const setName = (player, name) => {
    if (name === '') return;
    players[player].name = name;
  };

  const restartGame = () => {
    Gameboard.reset();
    activePlayerIndex = 0;
    gameOver = false;
  };

  const playRound = (x, y) => {
    if (gameOver) {
      console.log(`Game is over. Restart to play again.`);
      return { success: false, reason: 'Game over' };
    }

    const result = Gameboard.placeMark(x, y, getActivePlayer().symbol);

    if (!result.success) {
      console.log(result.reason);
      return result;
    }

    const winner = Gameboard.checkWinner();

    if (winner) {
      gameOver = true;
      const { name } = players.find((player) => player.symbol === winner);
      return {
        ...result,
        gameOver: true,
        winner: name,
      };
    }

    if (Gameboard.checkTie()) {
      return { ...result, gameOver: true, tie: true };
    }

    switchPlayer();

    return result;
  };

  return {
    playRound,
    getActivePlayer,
    restartGame,
    setName,
  };
})();

const { playRound, restartGame, setName } = GameController;

const firstPlayer = document.querySelector('#firstPlayer');
const secondPlayer = document.querySelector('#secondPlayer');

firstPlayer.addEventListener('blur', (e) => {
  setName(0, e.target.value);
});

secondPlayer.addEventListener('blur', (e) => {
  setName(1, e.target.value);
});

const DisplayController = (() => {
  const buildGrid = () => {
    const gameBoardContainer = document.querySelector('#gameboard');
    const board = Gameboard.getBoard();
    const fragment = document.createDocumentFragment();

    board.forEach((row, i) => {
      const tr = document.createElement('tr');
      row.forEach((_, j) => {
        const td = document.createElement('td');
        td.dataset.row = i;
        td.dataset.col = j;
        td.addEventListener('click', () => {
          const result = playRound(i, j);
          if (!result.success) return;
          updateCells();
          if (result.gameOver) {
            const resultDisplay = document.querySelector('#result');
            resultDisplay.textContent = result.winner
              ? `${result.winner} wins!`
              : 'Tie!';
          }
        });
        tr.appendChild(td);
      });
      fragment.appendChild(tr);
    });

    gameBoardContainer.appendChild(fragment);
  };

  function updateCells() {
    const board = Gameboard.getBoard();
    document.querySelectorAll('#gameboard td').forEach((td) => {
      const row = Number(td.dataset.row);
      const col = Number(td.dataset.col);
      td.textContent = board[row][col] ?? '';
    });
  }

  return { buildGrid, updateCells };
})();

DisplayController.buildGrid();

const resetButton = document.querySelector('#resetButton');

resetButton.addEventListener('click', () => {
  restartGame();
  DisplayController.updateCells();
  document.querySelector('#result').textContent = '';
});
