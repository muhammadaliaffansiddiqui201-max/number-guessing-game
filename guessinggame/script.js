// DOM Elements
const rangeText = document.getElementById('range-text');
const attemptsDisplay = document.getElementById('attempts-left');
const bestScoreDisplay = document.getElementById('best-score');
const feedbackBox = document.getElementById('feedback-box');
const feedbackText = document.getElementById('feedback-text');
const guessForm = document.getElementById('guess-form');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');
const guessHistory = document.getElementById('guess-history');
const restartBtn = document.getElementById('restart-btn');
const diffButtons = document.querySelectorAll('.diff-btn');

// Game State Variables
let maxNumber = 50;
let maxAttempts = 7;
let attemptsLeft = maxAttempts;
let secretNumber = 0;
let bestScore = null;
let guessedNumbers = [];
let gameOver = false;

// Initialize Game
function initGame() {
    secretNumber = Math.floor(Math.random() * maxNumber) + 1;
    attemptsLeft = maxAttempts;
    guessedNumbers = [];
    gameOver = false;

    // Reset UI
    rangeText.textContent = `1 and ${maxNumber}`;
    attemptsDisplay.textContent = attemptsLeft;
    guessInput.value = '';
    guessInput.min = 1;
    guessInput.max = maxNumber;
    guessInput.disabled = false;
    submitBtn.disabled = false;
    guessHistory.innerHTML = '';
    restartBtn.classList.add('hidden');

    updateFeedback('Awaiting your first signal...', '#10b981');
    guessInput.focus();
}

// Update Feedback Box Styling & Text
function updateFeedback(message, borderColor) {
    feedbackText.textContent = message;
    feedbackBox.style.borderLeftColor = borderColor;
    feedbackBox.classList.remove('shake');
    void feedbackBox.offsetWidth; // Trigger reflow for animation
    feedbackBox.classList.add('shake');
}

// Add Guess Pill to History
function addHistoryPill(num, type) {
    const pill = document.createElement('span');
    pill.classList.add('pill', type);
    pill.textContent = num;
    guessHistory.appendChild(pill);
}

// Handle Guess Submission
guessForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (gameOver) return;

    const userGuess = parseInt(guessInput.value, 10);

    // Validation
    if (isNaN(userGuess) || userGuess < 1 || userGuess > maxNumber) {
        updateFeedback(`Enter a valid number between 1 and ${maxNumber}.`, '#ef4444');
        return;
    }

    if (guessedNumbers.includes(userGuess)) {
        updateFeedback(`Signal ${userGuess} already scanned! Try another.`, '#f59e0b');
        guessInput.value = '';
        return;
    }

    guessedNumbers.push(userGuess);
    attemptsLeft--;
    attemptsDisplay.textContent = attemptsLeft;
    guessInput.value = '';

    // Check Win Condition
    if (userGuess === secretNumber) {
        const attemptsUsed = maxAttempts - attemptsLeft;
        updateFeedback(`CIPHER CRACKED! ${secretNumber} decoded in ${attemptsUsed} tries.`, '#10b981');
        addHistoryPill(userGuess, 'win');
        
        if (bestScore === null || attemptsUsed < bestScore) {
            bestScore = attemptsUsed;
            bestScoreDisplay.textContent = `${bestScore} tries`;
        }
        endGame();
        return;
    }

    // Check Loss Condition
    if (attemptsLeft === 0) {
        updateFeedback(`SYSTEM LOCKED! The cipher was ${secretNumber}.`, '#ef4444');
        addHistoryPill(userGuess, userGuess > secretNumber ? 'high' : 'low');
        endGame();
        return;
    }

    // Proximity Hints
    const difference = Math.abs(secretNumber - userGuess);
    const closenessThreshold = Math.ceil(maxNumber * 0.08); // Within 8% range

    if (userGuess > secretNumber) {
        const hint = difference <= closenessThreshold ? 'Scorching close, slightly HIGH!' : 'Signal too HIGH. Go lower.';
        updateFeedback(hint, '#f59e0b');
        addHistoryPill(userGuess, 'high');
    } else {
        const hint = difference <= closenessThreshold ? 'Scorching close, slightly LOW!' : 'Signal too LOW. Go higher.';
        updateFeedback(hint, '#38bdf8');
        addHistoryPill(userGuess, 'low');
    }
});

// End Game State
function endGame() {
    gameOver = true;
    guessInput.disabled = true;
    submitBtn.disabled = true;
    restartBtn.classList.remove('hidden');
}

// Difficulty Selector Logic
diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        diffButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        maxNumber = parseInt(btn.dataset.max, 10);
        maxAttempts = parseInt(btn.dataset.attempts, 10);
        bestScore = null;
        bestScoreDisplay.textContent = '-';
        initGame();
    });
});

// Restart Button Event
restartBtn.addEventListener('click', initGame);

// Start on Load
initGame();