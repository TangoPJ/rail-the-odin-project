import './style.css';

const Gameboard = (() => {
  const size = 3;

  let board = Array.from({ length: size }, () => new Array(size).fill(null));

  const getBoard = () => board;

  const placeMark = (x, y, symbol) => {
    if (x < 0 || x >= size || y < 0 || y >= size) {
      return { success: false, reason: 'Out of bounds' };
    }
    if (board[x][y] !== null) {
      return { success: false, reason: 'Cell occupied' };
    }
    board[x][y] = symbol;
    return { success: true };
  };

  const reset = () => {
    board = Array.from({ length: size }, () => new Array(size).fill(null));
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
      console.log(`${getActivePlayer().name} wins!`);
      return {
        ...result,
        gameOver: true,
        winner,
      };
    }

    if (Gameboard.checkTie()) {
      console.log('Tie!');
      return { ...result, gameOver: true, tie: true };
    }

    switchPlayer();

    return result;
  };

  return {
    playRound,
    getActivePlayer,
    restartGame,
  };
})();

const { playRound, getActivePlayer } = GameController;

playRound(1, 1); // 'X'
playRound(1, 2); // 'O'
playRound(0, 1); // 'X'
playRound(2, 2); // 'O'
playRound(2, 1); // 'X'

// Result: "Player 1 wins!"
