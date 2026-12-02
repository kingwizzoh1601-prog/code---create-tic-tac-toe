const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const turnIndicator = document.getElementById('turn-indicator');
const gameStatus = document.getElementById('game-status');
const restartBtn = document.getElementById('restart-btn');

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;

const winningConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function handleCellClick(e) {
  const cell = e.target;
  const index = parseInt(cell.getAttribute('data-index'));

  if (gameState[index] !== "" || !gameActive) {
    return;
  }

  gameState[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer === 'X' ? 'mark-x' : 'mark-o');
  cell.setAttribute('data-value', currentPlayer);
  cell.disabled = true;

  checkResult();
}

function checkResult() {
  let roundWon = false;
  let winningCombo = [];

  for (let i = 0; i < winningConditions.length; i++) {
    const [a, b, c] = winningConditions[i];
    if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
      roundWon = true;
      winningCombo = [a, b, c];
      break;
    }
  }

  if (roundWon) {
    gameStatus.textContent = `Player ${currentPlayer} wins!`;
    gameStatus.classList.add('winner');
    gameActive = false;
    winningCombo.forEach(index => {
      cells[index].classList.add('winning-cell');
    });
    return;
  }

  if (!gameState.includes("")) {
    gameStatus.textContent = "It's a draw!";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  gameStatus.textContent = `Player ${currentPlayer}'s turn`;
  
  if (turnIndicator) {
    turnIndicator.textContent = currentPlayer === 'X' ? "Your move" : "Their move";
  }
}

function restartGame() {
  currentPlayer = 'X';
  gameState = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  gameStatus.textContent = "Player X's turn";
  gameStatus.classList.remove('winner');
  
  if (turnIndicator) {
    turnIndicator.textContent = "Your move";
  }

  cells.forEach(cell => {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove('mark-x', 'mark-o', 'winning-cell');
    cell.removeAttribute('data-value');
  });
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', restartGame);