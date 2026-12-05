
// ============================================================
// CODE & CREATE — TIC-TAC-TOE
// Think. Code. Create.
//
// Team:
// Williamson — HTML, coordination and integration
// Shellah — CSS and responsive design
// Mya — JavaScript and computer opponent
// ============================================================


// ============================================================
// 1. DOM ELEMENTS
// ============================================================

const cells = document.querySelectorAll("[data-cell]");
const statusMessage = document.querySelector("#game-status");
const turnIndicator = document.querySelector("#turn-indicator");

const playerOneNameInput = document.querySelector("#player-one-name");
const playerTwoNameInput = document.querySelector("#player-two-name");
const playerOneSymbolSelect = document.querySelector("#player-one-symbol");
const gameModeSelect = document.querySelector("#game-mode");
const computerStrategySelect = document.querySelector("#computer-strategy");
const streakThresholdSelect = document.querySelector("#streak-threshold");

const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");
const forfeitButton = document.querySelector("#forfeit-button");
const stopButton = document.querySelector("#stop-button");

const playerWinsDisplay = document.querySelector("#player-wins");
const computerWinsDisplay = document.querySelector("#computer-wins");
const drawCountDisplay = document.querySelector("#draw-count");
const currentStreakDisplay = document.querySelector("#current-streak");
const bestStreakDisplay = document.querySelector("#best-streak");
const matchHistoryDisplay = document.querySelector("#match-history");

const strategyHelp = document.querySelector("#strategy-help");


// ============================================================
// 2. GAME STATE
// ============================================================

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

let board = Array(9).fill("");

let currentPlayer = "X";
let startingPlayer = "X";

let gameIsActive = false;
let gameMode = "pvp";
let computerStrategy = "auto";

let humanPlayer = "X";
let computerPlayer = "O";

let playerOneName = "Player 1";
let playerTwoName = "Player 2";

let streakThreshold = 5;
let computerTimer = null;
let roundNumber = 0;

let audioContext = null;
let soundEnabled = true;


// ============================================================
// 3. SAFE LOCAL STORAGE
// ============================================================

function loadData(key, fallback) {
  try {
    const storedData = localStorage.getItem(key);

    return storedData
      ? JSON.parse(storedData)
      : fallback;

  } catch (error) {
    console.warn("Unable to load saved data:", error);
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(value)
    );

  } catch (error) {
    console.warn("Unable to save data:", error);
  }
}


// ============================================================
// 4. STATISTICS
// ============================================================

function createStatistics() {
  return {
    playerWins: 0,
    opponentWins: 0,
    draws: 0,
    currentStreak: 0,
    bestStreak: 0
  };
}

const savedStatistics = loadData(
  "codeCreateStatisticsV2",
  {}
) || {};

let statistics = {
  pvp: {
    ...createStatistics(),
    ...savedStatistics.pvp
  },

  pvc: {
    ...createStatistics(),
    ...savedStatistics.pvc
  }
};

const savedHistory = loadData(
  "codeCreateMatchHistory",
  []
);

let matchHistory = Array.isArray(savedHistory)
  ? savedHistory
  : [];

function getStatistics() {
  return statistics[gameMode];
}

function saveStatistics() {
  saveData(
    "codeCreateStatisticsV2",
    statistics
  );

  saveData(
    "codeCreateMatchHistory",
    matchHistory
  );
}

function updateStatisticsDisplay() {
  const stats = getStatistics();

  playerWinsDisplay.textContent =
    stats.playerWins;

  computerWinsDisplay.textContent =
    stats.opponentWins;

  drawCountDisplay.textContent =
    stats.draws;

  currentStreakDisplay.textContent =
    stats.currentStreak;

  bestStreakDisplay.textContent =
    stats.bestStreak;

  const playerLabel = playerWinsDisplay
    .closest(".stat-item")
    ?.querySelector(".stat-label");

  const opponentLabel = computerWinsDisplay
    .closest(".stat-item")
    ?.querySelector(".stat-label");

  if (playerLabel) {
    playerLabel.textContent =
      `${playerOneName} wins`;
  }

  if (opponentLabel) {
    opponentLabel.textContent =
      gameMode === "pvc"
        ? "Computer wins"
        : `${playerTwoName} wins`;
  }

  updateMatchHistory();
  updateDifficultyDisplay();
}


// ============================================================
// 5. MATCH HISTORY
// ============================================================

function addMatchHistory(result) {
  const match = {
    mode: gameMode,

    playerOne: playerOneName,

    playerTwo:
      gameMode === "pvc"
        ? "Computer"
        : playerTwoName,

    result: result,

    date: new Date().toLocaleString()
  };

  matchHistory.unshift(match);

  // Retain the most recent 30 matches.
  matchHistory = matchHistory.slice(0, 30);

  saveStatistics();
}

function updateMatchHistory() {
  matchHistoryDisplay.replaceChildren();

  const relevantMatches = matchHistory.filter(
    match => match.mode === gameMode
  );

  if (relevantMatches.length === 0) {
    const item = document.createElement("li");

    item.textContent = "No matches recorded yet.";

    matchHistoryDisplay.appendChild(item);

    return;
  }

  relevantMatches.forEach(match => {
    const item = document.createElement("li");

    item.textContent =
      `${match.playerOne} vs ${match.playerTwo} — ` +
      `${match.result} — ${match.date}`;

    matchHistoryDisplay.appendChild(item);
  });
}


// ============================================================
// 6. PLAYER SETTINGS
// ============================================================

function getPlayerName(symbol) {
  if (symbol === humanPlayer) {
    return playerOneName;
  }

  return gameMode === "pvc"
    ? "Computer"
    : playerTwoName;
}

function getOppositeSymbol(symbol) {
  return symbol === "X" ? "O" : "X";
}

function readGameSettings() {
  playerOneName =
    playerOneNameInput.value.trim() || "Player 1";

  playerTwoName =
    playerTwoNameInput.value.trim() || "Player 2";

  humanPlayer =
    playerOneSymbolSelect.value === "O"
      ? "O"
      : "X";

  computerPlayer =
    getOppositeSymbol(humanPlayer);

  gameMode =
    gameModeSelect.value === "pvc"
      ? "pvc"
      : "pvp";

  computerStrategy =
    computerStrategySelect.value;

  streakThreshold =
    Number(streakThresholdSelect.value) || 5;

  savePlayerSettings();
}

function savePlayerSettings() {
  saveData("codeCreatePlayerSettings", {
    playerOneName,
    playerTwoName,
    humanPlayer,
    gameMode,
    computerStrategy,
    streakThreshold
  });
}

function restorePlayerSettings() {
  const settings = loadData(
    "codeCreatePlayerSettings",
    {}
  ) || {};

  playerOneNameInput.value =
    settings.playerOneName || "Player 1";

  playerTwoNameInput.value =
    settings.playerTwoName || "Player 2";

  playerOneSymbolSelect.value =
    settings.humanPlayer || "X";

  gameModeSelect.value =
    settings.gameMode || "pvp";

  computerStrategySelect.value =
    settings.computerStrategy || "auto";

  streakThresholdSelect.value =
    String(settings.streakThreshold || 5);

  readGameSettings();
}

function updateSetupControls() {
  const isComputerMode =
    gameModeSelect.value === "pvc";

  playerTwoNameInput.disabled =
    isComputerMode;

  computerStrategySelect.disabled =
    !isComputerMode;

  streakThresholdSelect.disabled =
    !isComputerMode ||
    computerStrategySelect.value !== "auto";
}


// ============================================================
// 7. GAME DISPLAY AND ACCESSIBILITY
// ============================================================

function updateTurnDisplay() {
  const playerName =
    getPlayerName(currentPlayer);

  turnIndicator.textContent =
    currentPlayer;

  turnIndicator.setAttribute(
    "aria-label",
    `Current player: ${playerName}, symbol ${currentPlayer}`
  );

  if (
    gameMode === "pvc" &&
    currentPlayer === computerPlayer
  ) {
    statusMessage.textContent =
      "Computer is thinking...";
  } else {
    statusMessage.textContent =
      `${playerName}'s turn (${currentPlayer})`;
  }

  updateBoardAvailability();
}

function updateBoardAvailability() {
  const computerIsPlaying =
    gameMode === "pvc" &&
    currentPlayer === computerPlayer;

  cells.forEach((cell, index) => {
    cell.disabled =
      !gameIsActive ||
      board[index] !== "" ||
      computerIsPlaying;
  });

  forfeitButton.disabled = !gameIsActive;
  stopButton.disabled = !gameIsActive;

  restartButton.disabled =
    roundNumber === 0;
}

function clearBoard() {
  board = Array(9).fill("");

  cells.forEach((cell, index) => {
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;

    cell.textContent = "";

    cell.classList.remove(
      "mark-x",
      "mark-o",
      "winning-cell"
    );

    cell.setAttribute(
      "aria-label",
      `Row ${row}, column ${column}, empty`
    );
  });
}


// ============================================================
// 8. SOUND EFFECTS
// ============================================================

function initializeAudio() {
  try {
    const AudioConstructor =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioConstructor) return;

    if (!audioContext) {
      audioContext = new AudioConstructor();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }

  } catch (error) {
    // Audio is optional and must not interrupt gameplay.
  }
}

function playSound(type = "move") {
  if (
    !soundEnabled ||
    !audioContext ||
    audioContext.state !== "running"
  ) return;

  try {
    const oscillator =
      audioContext.createOscillator();

    const gain =
      audioContext.createGain();

    const frequencies = {
      move: 440,
      win: 880,
      draw: 330,
      stop: 220
    };

    oscillator.type = "sine";

    oscillator.frequency.value =
      frequencies[type] || 440;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const now = audioContext.currentTime;

    gain.gain.setValueAtTime(0.06, now);

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      now + 0.18
    );

    oscillator.start(now);
    oscillator.stop(now + 0.2);

  } catch (error) {
    // Continue normally if audio is unavailable.
  }
}

function createSoundControl() {
  const soundButton =
    document.createElement("button");

  soundButton.type = "button";
  soundButton.textContent = "Sound: On";

  soundButton.setAttribute(
    "aria-pressed",
    "true"
  );

  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundButton.textContent =
      soundEnabled ? "Sound: On" : "Sound: Off";

    soundButton.setAttribute(
      "aria-pressed",
      String(soundEnabled)
    );

    saveData("codeCreateSoundEnabled", soundEnabled);

    if (soundEnabled) {
      initializeAudio();
      playSound();
    }
  });

  soundEnabled =
    loadData("codeCreateSoundEnabled", true) !== false;

  soundButton.textContent =
    soundEnabled ? "Sound: On" : "Sound: Off";

  soundButton.setAttribute(
    "aria-pressed",
    String(soundEnabled)
  );

  stopButton.parentElement.appendChild(soundButton);
}


// ============================================================
// 9. WIN AND DRAW DETECTION
// ============================================================

function findWinningCombination() {
  return winningCombinations.find(
    ([a, b, c]) =>
      board[a] &&
      board[a] === board[b] &&
      board[a] === board[c]
  );
}

function finishRound(
  winner = null,
  winningCombination = [],
  forfeited = false
) {
  if (!gameIsActive) return;

  gameIsActive = false;

  cancelComputerTurn();

  const stats = getStatistics();

  if (winner !== null) {
    const winnerName = getPlayerName(winner);

    if (winner === humanPlayer) {
      stats.playerWins++;
      stats.currentStreak++;

      stats.bestStreak = Math.max(
        stats.bestStreak,
        stats.currentStreak
      );

    } else {
      stats.opponentWins++;
      stats.currentStreak = 0;
    }

    winningCombination.forEach(index => {
      cells[index].classList.add("winning-cell");
    });

    const result = forfeited
      ? `${winnerName} wins by forfeit!`
      : `${winnerName} wins!`;

    statusMessage.textContent = result;

    turnIndicator.textContent = winner;

    turnIndicator.setAttribute(
      "aria-label",
      `Winner: ${winnerName}`
    );

    addMatchHistory(result);

    playSound("win");

  } else {
    stats.draws++;
    stats.currentStreak = 0;

    statusMessage.textContent =
      "It's a draw. Well played!";

    turnIndicator.textContent = "—";

    turnIndicator.setAttribute(
      "aria-label",
      "Round ended in a draw"
    );

    addMatchHistory("Draw");

    playSound("draw");
  }

  saveStatistics();
  updateStatisticsDisplay();
  updateBoardAvailability();
}


// ============================================================
// 10. GAME MOVES
// ============================================================

function makeMove(cellIndex) {
  if (
    !gameIsActive ||
    !Number.isInteger(cellIndex) ||
    cellIndex < 0 ||
    cellIndex >= board.length ||
    board[cellIndex] !== ""
  ) {
    return;
  }

  board[cellIndex] = currentPlayer;

  const cell = cells[cellIndex];

  cell.textContent = currentPlayer;

  cell.classList.add(
    currentPlayer === "X"
      ? "mark-x"
      : "mark-o"
  );

  cell.disabled = true;

  const row = Math.floor(cellIndex / 3) + 1;
  const column = (cellIndex % 3) + 1;

  cell.setAttribute(
    "aria-label",
    `Row ${row}, column ${column}, ${currentPlayer}`
  );

  playSound("move");

  const winningCombination =
    findWinningCombination();

  if (winningCombination) {
    finishRound(
      currentPlayer,
      winningCombination
    );

    // IMPORTANT: Stop execution after a win.
    return;
  }

  if (board.every(value => value !== "")) {
    finishRound();

    // Stop execution after a draw.
    return;
  }

  currentPlayer =
    getOppositeSymbol(currentPlayer);

  updateTurnDisplay();
  scheduleComputerTurn();
}

function handleCellClick(event) {
  if (!gameIsActive) return;

  if (
    gameMode === "pvc" &&
    currentPlayer === computerPlayer
  ) {
    return;
  }

  initializeAudio();

  const cellIndex = Number(
    event.currentTarget.dataset.cell
  );

  makeMove(cellIndex);
}


// ============================================================
// 11. COMPUTER TIMER MANAGEMENT
// ============================================================

function cancelComputerTurn() {
  if (computerTimer !== null) {
    clearTimeout(computerTimer);
    computerTimer = null;
  }
}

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


// ============================================================
// 12. COMPUTER INTELLIGENCE
// ============================================================

function getAvailableMoves() {
  return board
    .map((cell, index) =>
      cell === "" ? index : null
    )
    .filter(index => index !== null);
}

function getRandomMove() {
  const availableMoves =
    getAvailableMoves();

  if (availableMoves.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(
    Math.random() * availableMoves.length
  );

  return availableMoves[randomIndex];
}

// Mya's strategic computer algorithm.
function getStrategicMove(
  computerSymbol = computerPlayer
) {
  const human =
    getOppositeSymbol(computerSymbol);

  const availableMoves =
    getAvailableMoves();

  function wouldWin(move, player) {
    const testBoard = [...board];

    testBoard[move] = player;

    return winningCombinations.some(
      ([a, b, c]) =>
        testBoard[a] &&
        testBoard[a] === testBoard[b] &&
        testBoard[a] === testBoard[c]
    );
  }

  // Priority 1: Win immediately.
  for (const move of availableMoves) {
    if (wouldWin(move, computerSymbol)) {
      return move;
    }
  }

  // Priority 2: Block the opponent.
  for (const move of availableMoves) {
    if (wouldWin(move, human)) {
      return move;
    }
  }

  // Priority 3: Take the centre.
  if (availableMoves.includes(4)) {
    return 4;
  }

  // Priority 4: Take an available corner.
  const corners = [0, 2, 6, 8];

  const availableCorners = corners.filter(
    move => availableMoves.includes(move)
  );

  if (availableCorners.length > 0) {
    return availableCorners[
      Math.floor(
        Math.random() * availableCorners.length
      )
    ];
  }

  // Priority 5: Take any available square.
  return getRandomMove();
}


// ============================================================
// 13. AUTOMATIC DIFFICULTY PROGRESSION
// ============================================================

function getActiveStrategy() {
  if (computerStrategy === "random") {
    return "random";
  }

  if (computerStrategy === "strategic") {
    return "strategic";
  }

  // Automatic mode:
  // Unlock strategic difficulty after the
  // player reaches the selected win streak.
  return statistics.pvc.bestStreak >= streakThreshold
    ? "strategic"
    : "random";
}

function updateDifficultyDisplay() {
  if (!strategyHelp) return;

  if (gameMode !== "pvc") {
    strategyHelp.textContent =
      "Computer difficulty applies to Player vs Computer mode.";

    return;
  }

  const strategy = getActiveStrategy();

  if (computerStrategy === "auto") {
    if (strategy === "strategic") {
      strategyHelp.textContent =
        "Strategic difficulty unlocked! The computer is now smarter.";
    } else {
      strategyHelp.textContent =
        `Win ${streakThreshold} consecutive matches ` +
        "to unlock strategic difficulty.";
    }

  } else {
    strategyHelp.textContent =
      strategy === "strategic"
        ? "Strategic mode: the computer prioritizes winning and blocking."
        : "Random mode: the computer chooses available squares randomly.";
  }
}

function computerTurn() {
  if (
    !gameIsActive ||
    gameMode !== "pvc" ||
    currentPlayer !== computerPlayer
  ) {
    return;
  }

  const strategy = getActiveStrategy();

  const computerMove =
    strategy === "strategic"
      ? getStrategicMove(computerPlayer)
      : getRandomMove();

  if (computerMove !== null) {
    makeMove(computerMove);
  }
}


// ============================================================
// 14. GAME LIFECYCLE
// ============================================================

function startGame() {
  initializeAudio();

  cancelComputerTurn();

  readGameSettings();

  startingPlayer = humanPlayer;

  roundNumber = 0;

  restartGame(false);
}

function restartGame(alternateStarter = true) {
  initializeAudio();

  cancelComputerTurn();

  if (alternateStarter === true) {
    startingPlayer =
      getOppositeSymbol(startingPlayer);
  } else {
    startingPlayer = humanPlayer;
  }

  clearBoard();

  currentPlayer = startingPlayer;

  gameIsActive = true;

  roundNumber++;

  updateTurnDisplay();
  updateStatisticsDisplay();

  scheduleComputerTurn();
}

function stopGame() {
  if (!gameIsActive) return;

  cancelComputerTurn();

  gameIsActive = false;

  statusMessage.textContent =
    "Game stopped. Click Start Game or Restart to play again.";

  turnIndicator.textContent = "—";

  turnIndicator.setAttribute(
    "aria-label",
    "Game stopped"
  );

  updateBoardAvailability();

  playSound("stop");
}

function forfeitGame() {
  if (!gameIsActive) return;

  // In PvC, the human always forfeits.
  // In PvP, the current player forfeits.
  const forfeitingPlayer =
    gameMode === "pvc"
      ? humanPlayer
      : currentPlayer;

  const winner =
    getOppositeSymbol(forfeitingPlayer);

  const playerName =
    getPlayerName(forfeitingPlayer);

  const confirmed = window.confirm(
    `${playerName}, are you sure you want to forfeit?`
  );

  if (!confirmed) return;

  finishRound(winner, [], true);
}


// ============================================================
// 15. EVENT LISTENERS
// ============================================================

cells.forEach(cell => {
  cell.addEventListener(
    "click",
    handleCellClick
  );
});

startButton.addEventListener(
  "click",
  startGame
);

restartButton.addEventListener(
  "click",
  () => restartGame(true)
);

stopButton.addEventListener(
  "click",
  stopGame
);

forfeitButton.addEventListener(
  "click",
  forfeitGame
);

gameModeSelect.addEventListener(
  "change",
  updateSetupControls
);

computerStrategySelect.addEventListener(
  "change",
  updateSetupControls
);


// ============================================================
// 16. INITIALIZE APPLICATION
// ============================================================

function initializeGame() {
  restorePlayerSettings();

  updateSetupControls();

  createSoundControl();

  clearBoard();

  gameIsActive = false;

  turnIndicator.textContent = "—";

  turnIndicator.setAttribute(
    "aria-label",
    "Waiting to start"
  );

  statusMessage.textContent =
    "Choose your settings and click Start Game.";

  updateStatisticsDisplay();

  updateBoardAvailability();
}

initializeGame();

// ============================================================
// END — CODE & CREATE
// ============================================================
