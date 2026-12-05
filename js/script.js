const cells = document.querySelectorAll("[data-cell]");
const statusMessage = document.querySelector("#game-status");
const turnIndicator = document.querySelector("#turn-indicator");
const restartButton = document.querySelector("#restart-button");
// Player setup controls
const playerOneNameInput = document.querySelector("#player-one-name");
const playerTwoNameInput = document.querySelector("#player-two-name");
const playerOneSymbolSelect = document.querySelector("#player-one-symbol");

// Game settings
const gameModeSelect = document.querySelector("#game-mode");
const computerStrategySelect = document.querySelector("#computer-strategy");
const streakThresholdSelect = document.querySelector("#streak-threshold");

// Game action buttons
const startButton = document.querySelector("#start-button");
const forfeitButton = document.querySelector("#forfeit-button");
const stopButton = document.querySelector("#stop-button");

// Statistics display
const playerWinsDisplay = document.querySelector("#player-wins");
const computerWinsDisplay = document.querySelector("#computer-wins");
const drawCountDisplay = document.querySelector("#draw-count");
const currentStreakDisplay = document.querySelector("#current-streak");
const bestStreakDisplay = document.querySelector("#best-streak");
const matchHistoryDisplay = document.querySelector("#match-history");
const difficultyDisplay = document.querySelector("#difficulty-display");

const winningCombinations = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameIsActive = true;
let gameMode = "pvc";
let difficultyLevels = ["easy", "medium", "hard"];
let currentDifficulty = 0;

let playerOneSymbol = "X";
let playerTwoSymbol = "O";
let humanPlayer = "X";
let computerPlayer = "O";

let playerOneName = "Player 1";
let playerTwoName = "Player 2";
let nextStartingPlayer = "X";
let startingPlayer = "X";

let computerStrategy = "auto";
let streakThreshold = 5;

function applyGameSettings() {
  playerOneName = playerOneNameInput.value.trim() || "Player 1";
  playerTwoName = playerTwoNameInput.value.trim() || "Player 2";

  playerOneSymbol = playerOneSymbolSelect.value;
  playerTwoSymbol = playerOneSymbol === "X" ? "O" : "X";

  gameMode = gameModeSelect.value;
  computerStrategy = computerStrategySelect.value;

  streakThreshold = Number(streakThresholdSelect.value);

  humanPlayer = playerOneSymbol;
  computerPlayer = playerTwoSymbol;

  nextStartingPlayer = playerOneSymbol;
currentPlayer = nextStartingPlayer;
updateDifficultyDisplay();
}
function getPlayerName(symbol) {
  if (gameMode === "pvc" && symbol === computerPlayer) {
    return "Computer";
  }

  return symbol === playerOneSymbol ? playerOneName : playerTwoName;
}

function updateTurnDisplay() {
  turnIndicator.textContent = currentPlayer;
  turnIndicator.setAttribute(
    "aria-label",
    `Current player: ${getPlayerName(currentPlayer)} (${currentPlayer})`
  );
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
    nextStartingPlayer = startingPlayer === "X" ? "O" : "X";
    const computerWon = gameMode === "pvc" && currentPlayer === computerPlayer;
recordWin(currentPlayer, computerWon);

    winningCombination.forEach(index =>
      cells[index].classList.add("winning-cell")
    );

    statusMessage.textContent = `${getPlayerName(currentPlayer)} wins!`;
    turnIndicator.textContent = currentPlayer;
    return;
  }

  if (board.every(value => value !== "")) {
    gameIsActive = false;
    nextStartingPlayer = startingPlayer === "X" ? "O" : "X";
    recordDraw();
    statusMessage.textContent = "It's a draw. Well played!";
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusMessage.textContent = `${getPlayerName(currentPlayer)}'s turn (${currentPlayer})`;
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
  currentPlayer = nextStartingPlayer;
  startingPlayer = currentPlayer;
  gameIsActive = true;

  cells.forEach((cell, index) => {
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;

    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("mark-x", "mark-o", "winning-cell");
    cell.setAttribute("aria-label", `Row ${row}, column ${column}`);
  });

  statusMessage.textContent =
    `${getPlayerName(currentPlayer)}'s turn (${currentPlayer})`;

  updateTurnDisplay();

  if (gameMode === "pvc" && currentPlayer === computerPlayer) {
    setTimeout(computerTurn, 600);
  }
}

function handleForfeit() {
  if (!gameIsActive) return;

  gameIsActive = false;

  let winner;

  if (gameMode === "pvc") {
    winner = computerPlayer;
    recordWin(winner, true);
  } else {
    winner = currentPlayer === "X" ? "O" : "X";
    recordWin(winner, false);
  }

  nextStartingPlayer =
    startingPlayer === "X" ? "O" : "X";

  statusMessage.textContent =
    `${getPlayerName(winner)} wins by forfeit!`;

  updateTurnDisplay();
}

function handleStop() {
  if (!gameIsActive) return;

  gameIsActive = false;

  statusMessage.textContent =
    "Game stopped. Press Restart game to play again.";
}

  
cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

restartButton.addEventListener("click", restartGame);

forfeitButton.addEventListener("click", handleForfeit);

stopButton.addEventListener("click", handleStop);

startButton.addEventListener("click", () => {
  applyGameSettings();
  restartGame();
});

updateTurnDisplay();
function getCurrentDifficulty() {
  return difficultyLevels[currentDifficulty];
}
function updateDifficultyDisplay() {
  if (!difficultyDisplay) return;

  if (gameMode !== "pvc") {
    difficultyDisplay.textContent = "Computer difficulty: Not applicable";
    return;
  }

  if (computerStrategy === "random") {
    difficultyDisplay.textContent = "Computer difficulty: Random";
    return;
  }

  if (computerStrategy === "strategic") {
    difficultyDisplay.textContent = "Computer difficulty: Strategic";
    return;
  }

  const difficulty = getCurrentDifficulty();
  const formattedDifficulty =
    difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  difficultyDisplay.textContent =
    `Computer difficulty: ${formattedDifficulty}`;
}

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
function getBestMove(player) {
  let bestScore = -Infinity;
  let bestMove = null;

  for (const move of getAvailableMoves()) {
    board[move] = player;

    const score = minimax(board, 0, false, player);

    board[move] = "";

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function minimax(currentBoard, depth, isMaximizing, computer) {
  const human = computer === "X" ? "O" : "X";

  const winner = checkWinner(currentBoard);

  if (winner === computer) return 10 - depth;
  if (winner === human) return depth - 10;
  if (currentBoard.every(cell => cell !== "")) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === "") {
        currentBoard[i] = computer;
        const score = minimax(currentBoard, depth + 1, false, computer);
        currentBoard[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }

    return bestScore;
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === "") {
        currentBoard[i] = human;
        const score = minimax(currentBoard, depth + 1, true, computer);
        currentBoard[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }

    return bestScore;
  }
}

function checkWinner(currentBoard) {
  return winningCombinations.reduce((winner, [a, b, c]) => {
    if (
      currentBoard[a] &&
      currentBoard[a] === currentBoard[b] &&
      currentBoard[a] === currentBoard[c]
    ) {
      return currentBoard[a];
    }

    return winner;
  }, null);
}
function computerTurn() {
  if (!gameIsActive || gameMode !== "pvc" || currentPlayer !== computerPlayer) return;

  let computerMove;

if (computerStrategy === "random") {
  computerMove = getRandomMove();

} else if (computerStrategy === "strategic") {
  computerMove = getStrategicMove(computerPlayer);

} else {
  const difficulty = getCurrentDifficulty();

  if (difficulty === "easy") {
    computerMove = getRandomMove();
  } else if (difficulty === "medium") {
    computerMove = getStrategicMove(computerPlayer);
  } else {
    computerMove = getBestMove(computerPlayer);
  }
}

  if (computerMove !== null) {
    makeMove(computerMove);
  }
}

let statistics = JSON.parse(localStorage.getItem("ticTacToeStats")) || {};

statistics = {
  playerXWins: 0,
  playerOWins: 0,
  computerWins: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastWinner: null,
  difficulty: 0,
  matchHistory: [],
  ...statistics
};

currentDifficulty = statistics.difficulty;


renderStatistics();

function saveStatistics() {
  statistics.difficulty = currentDifficulty;

  localStorage.setItem(
    "ticTacToeStats",
    JSON.stringify(statistics)
  );
}
function renderStatistics() {
  playerWinsDisplay.textContent =
    statistics.playerXWins + statistics.playerOWins;

  computerWinsDisplay.textContent = statistics.computerWins;
  drawCountDisplay.textContent = statistics.draws;
  currentStreakDisplay.textContent = statistics.currentStreak;
  bestStreakDisplay.textContent = statistics.bestStreak;

  matchHistoryDisplay.innerHTML = "";

  if (statistics.matchHistory.length === 0) {
    matchHistoryDisplay.textContent = "No matches played yet.";
    return;
  }

  statistics.matchHistory.forEach((match) => {
    const historyItem = document.createElement("li");
    historyItem.textContent = match;
    matchHistoryDisplay.appendChild(historyItem);
  });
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
  const winnerName = getPlayerName(winner);

statistics.matchHistory.unshift(
  `${winnerName} won (${winner})`
);

if (statistics.matchHistory.length > 10) {
  statistics.matchHistory.pop();
}

if (statistics.lastWinner === winnerKey) {
  statistics.currentStreak++;
} else {
  statistics.currentStreak = 1;
}

statistics.lastWinner = winnerKey;

  if (statistics.currentStreak > statistics.bestStreak) {
    statistics.bestStreak = statistics.currentStreak;
  }
if (
  !isComputer &&
  gameMode === "pvc" &&
  computerStrategy === "auto" &&
  statistics.currentStreak % streakThreshold === 0
) {
  if (currentDifficulty < difficultyLevels.length - 1) {
    currentDifficulty++;
    updateDifficultyDisplay();
  }
}
  saveStatistics();
  renderStatistics();
}

function recordDraw() {
  statistics.draws++;
  statistics.currentStreak = 0;
  statistics.lastWinner = null;

  statistics.matchHistory.unshift("Match ended in a draw");

  if (statistics.matchHistory.length > 10) {
    statistics.matchHistory.pop();
  }

  saveStatistics();
  renderStatistics();
}

