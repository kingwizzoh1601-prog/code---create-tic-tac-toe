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

function updateTurnDisplay() {
  turnIndicator.textContent = currentPlayer;
  turnIndicator.setAttribute("aria-label", `Current player: ${currentPlayer}`);
}

function findWinningCombination() {
  return winningCombinations.find(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  );
}

function handleCellClick(event) {
  const cell = event.currentTarget;
  const cellIndex = Number(cell.dataset.cell);
  if (!gameIsActive || board[cellIndex] !== "") return;

  board[cellIndex] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer === "X" ? "mark-x" : "mark-o");
  cell.disabled = true;
  cell.setAttribute("aria-label", `${cell.getAttribute("aria-label")}, ${currentPlayer}`);

  const winningCombination = findWinningCombination();
  if (winningCombination) {
    gameIsActive = false;
    winningCombination.forEach(index => cells[index].classList.add("winning-cell"));
    statusMessage.textContent = `Player ${currentPlayer} wins!`;
    turnIndicator.textContent = currentPlayer;
    return;
  }

  if (board.every(value => value !== "")) {
    gameIsActive = false;
    statusMessage.textContent = "It's a draw. Well played!";
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusMessage.textContent = `Player ${currentPlayer}'s turn`;
  updateTurnDisplay();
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
