const cells = document.querySelectorAll("[data-cell]");
const statusMessage = document.querySelector("#game-status");
const turnIndicator = document.querySelector("#turn-indicator");
const restartButton = document.querySelector("#restart-button");


// Game setup controls
const playerOneNameInput = document.querySelector("#player-one-name");
const playerTwoNameInput = document.querySelector("#player-two-name");
const playerOneSymbolSelect = document.querySelector("#player-one-symbol");
const gameModeSelect = document.querySelector("#game-mode");
const computerStrategySelect = document.querySelector("#computer-strategy");
const streakThresholdSelect = document.querySelector("#streak-threshold");

// Game action buttons
const startButton = document.querySelector("#start-button");
const forfeitButton = document.querySelector("#forfeit-button");
const stopButton = document.querySelector("#stop-button");

// Statistics elements
const playerWinsDisplay = document.querySelector("#player-wins");
const computerWinsDisplay = document.querySelector("#computer-wins");
const drawCountDisplay = document.querySelector("#draw-count");
const currentStreakDisplay = document.querySelector("#current-streak");
const bestStreakDisplay = document.querySelector("#best-streak");
const matchHistoryDisplay = document.querySelector("#match-history");


const winningCombinations = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameIsActive = true;

let gameMode = "pvp";
let computerStrategy = "auto";

let humanPlayer = "X";
let computerPlayer = "O";

let playerOneName = "Player 1";
let playerTwoName = "Player 2";
let streakThreshold = 5;
let computerTimer = null;



function updateTurnDisplay() {
  const playerName = getPlayerName(currentPlayer);

  turnIndicator.textContent = currentPlayer;

  turnIndicator.setAttribute(
    "aria-label",
    `Current player: ${playerName}, symbol ${currentPlayer}`
  );

  statusMessage.textContent =
    `${playerName}'s turn (${currentPlayer})`;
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

    statusMessage.textContent =
  `${getPlayerName(currentPlayer)} wins!`;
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

  scheduleComputerTurn();
}

function handleCellClick(event) {
  if (gameMode === "pvc" && currentPlayer === computerPlayer) {
    return;
  }

  const cellIndex = Number(event.currentTarget.dataset.cell);
  makeMove(cellIndex);
}

function restartGame() {
  cancelComputerTurn();

  board = Array(9).fill("");
  currentPlayer = humanPlayer;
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


// Read the player's selected game settings
function readGameSettings() {
  playerOneName = playerOneNameInput.value.trim() || "Player 1";

  playerTwoName = playerTwoNameInput.value.trim() || "Player 2";

  humanPlayer = playerOneSymbolSelect.value;

  computerPlayer = humanPlayer === "X" ? "O" : "X";

  gameMode = gameModeSelect.value;

  computerStrategy = computerStrategySelect.value;

  streakThreshold = Number(streakThresholdSelect.value);
}

// Start a game using the selected settings
function startGame() {
  readGameSettings();
  restartGame();
}

// Listen for clicks on the Start Game button
startButton.addEventListener("click", startGame);


// Return the name associated with a game symbol
function getPlayerName(symbol) {
  if (symbol === humanPlayer) {
    return playerOneName;
  }

  if (gameMode === "pvc") {
    return "Computer";
  }

  return playerTwoName;
}

// Cancel any pending computer move
function cancelComputerTurn() {
  if (computerTimer !== null) {
    clearTimeout(computerTimer);
    computerTimer = null;
  }
}

// Schedule the computer's next move
function scheduleComputerTurn() {
  cancelComputerTurn();

  if (
    gameIsActive &&
    gameMode === "pvc" &&
    currentPlayer === computerPlayer
  ) {
    computerTimer = setTimeout(() => {
      computerTimer = null;
      computerTurn();
    }, 600);
  }
}
