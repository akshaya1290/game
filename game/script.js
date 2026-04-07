// --- State ---
const symbolSet = ['🚀', '👽', '👾', '🤖', '🌟', '⚡', '🌙', '🔥'];
let cardsArray = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let timeElapsed = 0;
let timerInterval = null;
let gameStarted = false;
let currentScore = 0;

// --- DOM Elements ---
const gridContainer = document.getElementById('game-grid');
const movesDisplay = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const restartBtn = document.getElementById('restart-btn');
const leaderboardBtn = document.getElementById('leaderboard-btn');

const gameOverModal = document.getElementById('game-over-modal');
const finalTimeDisplay = document.getElementById('final-time');
const finalMovesDisplay = document.getElementById('final-moves');
const finalScoreDisplay = document.getElementById('final-score');
const playerNameInput = document.getElementById('player-name');
const saveScoreBtn = document.getElementById('save-score-btn');
const playAgainBtn = document.getElementById('play-again-btn');

const leaderboardModal = document.getElementById('leaderboard-modal');
const closeLeaderboardBtn = document.getElementById('close-leaderboard-btn');
const leaderboardBody = document.getElementById('leaderboard-body');
const toastEl = document.getElementById('toast');

// --- Initialization ---
function initGame() {
    clearInterval(timerInterval);
    timeElapsed = 0;
    moves = 0;
    matches = 0;
    gameStarted = false;
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    currentScore = 0;
    
    movesDisplay.textContent = moves;
    timerDisplay.textContent = '00:00';
    gridContainer.innerHTML = '';
    gameOverModal.classList.add('hidden');
    clearConfetti();

    // Create a shuffled array of pairs
    cardsArray = [...symbolSet, ...symbolSet];
    shuffleArray(cardsArray);
    
    // Generate DOM
    cardsArray.forEach((symbol) => {
        const cardElt = document.createElement('div');
        cardElt.classList.add('card');
        cardElt.dataset.symbol = symbol;
        
        cardElt.innerHTML = `
            <div class="card-back card-face"></div>
            <div class="card-front card-face">${symbol}</div>
        `;
        
        cardElt.addEventListener('click', flipCard);
        gridContainer.appendChild(cardElt);
    });
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// --- Interaction Logic ---
function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return; // Prevent double click on same card

    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    this.classList.add('flipped');

    if (!firstCard) {
        // First click
        firstCard = this;
        return;
    }

    // Second click
    secondCard = this;
    moves++;
    movesDisplay.textContent = moves;
    checkForMatch();
}

function checkForMatch() {
    const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    
    matches++;
    resetBoard();

    if (matches === symbolSet.length) {
        endGame();
    }
}

function unflipCards() {
    lockBoard = true; // prevent more clicks
    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetBoard();
    }, 1000); // 1 second delay
}

function resetBoard() {
    [firstCard, secondCard] = [null, null];
    lockBoard = false;
}

// --- Timer & Score ---
function startTimer() {
    timerInterval = setInterval(() => {
        timeElapsed++;
        let minutes = Math.floor(timeElapsed / 60);
        let seconds = timeElapsed % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function endGame() {
    clearInterval(timerInterval);
    
    // Calculate Score
    // Base score = 10000. Deduct for time and moves.
    const timeDeduction = timeElapsed * 10;
    const movesDeduction = moves * 20;
    currentScore = Math.max(0, 10000 - timeDeduction - movesDeduction);

    finalTimeDisplay.textContent = timerDisplay.textContent;
    finalMovesDisplay.textContent = moves;
    finalScoreDisplay.textContent = currentScore;
    playerNameInput.value = ''; // clear input

    setTimeout(() => {
        startConfetti();
        gameOverModal.classList.remove('hidden');
    }, 500); // Wait for the last flip animation to finish
}

// --- Leaderboard functionality ---
function getLeaderboard() {
    return JSON.parse(localStorage.getItem('memoryLeaderboard')) || [];
}

function saveScore() {
    const name = playerNameInput.value.trim();
    if (!name) {
        showToast("Please enter your name!");
        return;
    }

    const leaderboard = getLeaderboard();
    leaderboard.push({ name: name, score: currentScore, time: timeElapsed, moves: moves });
    leaderboard.sort((a, b) => b.score - a.score); // descending
    localStorage.setItem('memoryLeaderboard', JSON.stringify(leaderboard.slice(0, 10))); // keep top 10

    showToast("Score saved!");
    saveScoreBtn.disabled = true; // prevent double save
    
    setTimeout(() => {
        gameOverModal.classList.add('hidden');
        showLeaderboard();
    }, 1000);
}

function showLeaderboard() {
    const leaderboard = getLeaderboard();
    leaderboardBody.innerHTML = '';

    if (leaderboard.length === 0) {
        leaderboardBody.innerHTML = '<tr><td colspan="3" class="text-center">No scores yet!</td></tr>';
    } else {
        leaderboard.forEach((entry, index) => {
            const tr = document.createElement('tr');
            let rank = index + 1;
            if(rank === 1) rank = '🥇 1';
            else if(rank === 2) rank = '🥈 2';
            else if(rank === 3) rank = '🥉 3';

            tr.innerHTML = `
                <td>${rank}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
            `;
            leaderboardBody.appendChild(tr);
        });
    }

    leaderboardModal.classList.remove('hidden');
}

// --- Utils ---
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    setTimeout(() => toastEl.classList.add('hidden'), 3000);
}

// --- Event Listeners ---
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', () => {
    saveScoreBtn.disabled = false;
    initGame();
});
leaderboardBtn.addEventListener('click', showLeaderboard);
closeLeaderboardBtn.addEventListener('click', () => leaderboardModal.classList.add('hidden'));
saveScoreBtn.addEventListener('click', saveScore);

// --- Confetti Animation ---
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let animationId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);

function startConfetti() {
    resizeCanvas();
    const confetti = [];
    const colors = ['#8b5cf6', '#ec4899', '#10b981', '#fcd34d', '#3b82f6'];
    
    for(let i=0; i<100; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 5 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: Math.random() * 4 + 2,
            angle: Math.random() * 360,
            spin: Math.random() * 5 - 2.5
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = false;
        confetti.forEach(c => {
            c.y += c.speed;
            c.angle += c.spin;
            if (c.y < canvas.height) active = true;

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.angle * Math.PI / 180);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w/2, -c.h/2, c.w, c.h);
            ctx.restore();
        });
        
        if(active) {
            animationId = requestAnimationFrame(animate);
        }
    }
    animate();
}

function clearConfetti() {
    if(animationId) cancelAnimationFrame(animationId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// --- Start ---
initGame();
