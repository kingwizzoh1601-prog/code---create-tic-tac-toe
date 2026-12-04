const cells = document.querySelectorAll("[data-cell]");
const statusMessage = document.querySelector("#game-status");
const turnIndicator = document.querySelector("#turn-indicator");
const restartButton = document.querySelector("#restart-button");

const winningCombinations = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameIsActive = true;
let gameMode = "pvc";
let computerStrategy = "strategic";
const humanPlayer = "X";
const computerPlayer = "O";

function updateTurnDisplay() {
  turnIndicator.textContent = currentPlayer;
  turnIndicator.setAttribute("aria-label", `Current player: ${currentPlayer}`);
}

function findWinningCombination() {
  return winningCombinations.find(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  );
}

function makeMove(cellIndex) {
  if (!gameIsActive || board[cellIndex] !== "") return;

  board[cellIndex] = currentPlayer;

  const cell = cells[cellIndex];
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer === "X" ? "mark-x" : "mark-o");
  cell.disabled = true;

  const winningCombination = findWinningCombination();

  if (winningCombination) {
    gameIsActive = false;
    const computerWon = gameMode === "pvc" && currentPlayer === computerPlayer;
recordWin(currentPlayer, computerWon);

    winningCombination.forEach(index =>
      cells[index].classList.add("winning-cell")
    );

    statusMessage.textContent = computerWon
  ? "Computer wins!"
  : `Player ${currentPlayer} wins!`;
    turnIndicator.textContent = currentPlayer;
    return;
  }

  if (board.every(value => value !== "")) {
    gameIsActive = false;
    recordDraw();
    statusMessage.textContent = "It's a draw. Well played!";
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusMessage.textContent = `Player ${currentPlayer}'s turn`;
  updateTurnDisplay();

  if (gameMode === "pvc" && currentPlayer === computerPlayer) {
  setTimeout(computerTurn, 600);
}
}

function handleCellClick(event) {
  if (gameMode === "pvc" && currentPlayer === computerPlayer) {
    return;
  }

  const cellIndex = Number(event.currentTarget.dataset.cell);
  makeMove(cellIndex);
}

function restartGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameIsActive = true;

  cells.forEach((cell, index) => {
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("mark-x", "mark-o", "winning-cell");
    cell.setAttribute("aria-label", `Row ${row}, column ${column}`);
  });

  statusMessage.textContent = "Player X's turn";
  updateTurnDisplay();
}

cells.forEach(cell => cell.addEventListener("click", handleCellClick));
restartButton.addEventListener("click", restartGame);
updateTurnDisplay();
function getAvailableMoves() {
  return board
    .map((cell, index) => cell === "" ? index : null)
    .filter(index => index !== null);
}

function getRandomMove() {
  const availableMoves = getAvailableMoves();

  if (availableMoves.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * availableMoves.length);

  return availableMoves[randomIndex];
}
function getStrategicMove(computerPlayer = "O") {
  const human = computerPlayer === "X" ? "O" : "X";
  const availableMoves = getAvailableMoves();

  function wouldWin(move, player) {
    const testBoard = [...board];
    testBoard[move] = player;

    return winningCombinations.some(([a, b, c]) =>
      testBoard[a] &&
      testBoard[a] === testBoard[b] &&
      testBoard[a] === testBoard[c]
    );
  }

  // 1. Win if possible
  for (const move of availableMoves) {
    if (wouldWin(move, computerPlayer)) return move;
  }

  // 2. Block the human
  for (const move of availableMoves) {
    if (wouldWin(move, human)) return move;
  }

  // 3. Take centre
  if (availableMoves.includes(4)) return 4;

  // 4. Take a corner
  const corners = [0, 2, 6, 8];
  const availableCorners = corners.filter(move =>
    availableMoves.includes(move)
  );

  if (availableCorners.length > 0) {
    return availableCorners[
      Math.floor(Math.random() * availableCorners.length)
    ];
  }

  return getRandomMove();
}
function computerTurn() {
  if (!gameIsActive || gameMode !== "pvc" || currentPlayer !== computerPlayer) return;

  const computerMove = computerStrategy === "strategic"
    ? getStrategicMove(computerPlayer)
    : getRandomMove();

  if (computerMove !== null) {
    makeMove(computerMove);
  }
}
let statistics = JSON.parse(localStorage.getItem("ticTacToeStats")) || {
  playerXWins: 0,
  playerOWins: 0,
  computerWins: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
lastWinner: null
};

function saveStatistics() {
  localStorage.setItem(
    "ticTacToeStats",
    JSON.stringify(statistics)
  );
}

function recordWin(winner, isComputer = false) {
  if (isComputer) {
    statistics.computerWins++;
  } else if (winner === "X") {
    statistics.playerXWins++;
  } else {
    statistics.playerOWins++;
  }

  const winnerKey = isComputer ? "computer" : winner;

if (statistics.lastWinner === winnerKey) {
  statistics.currentStreak++;
} else {
  statistics.currentStreak = 1;
}

statistics.lastWinner = winnerKey;

  if (statistics.currentStreak > statistics.bestStreak) {
    statistics.bestStreak = statistics.currentStreak;
  }

  saveStatistics();
}

function recordDraw() {
  statistics.draws++;
  statistics.currentStreak = 0;
  statistics.lastWinner = null;

  saveStatistics();
}

