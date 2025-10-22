(() => {
  const form = document.getElementById('guess-form');
  const input = document.getElementById('guess');
  const submitBtn = document.getElementById('submit-btn');
  const resetBtn = document.getElementById('reset-btn');
  const attemptCountEl = document.getElementById('attempt-count');
  const prevListEl = document.getElementById('prev-list');
  const messageEl = document.getElementById('message');

  let secretNumber = null;
  let attempts = 0;
  let previousGuesses = [];
  let finished = false;

  function newGame(resetGuesses = true) {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    finished = false;
    input.disabled = false;
    submitBtn.disabled = false;
    input.value = '';
    input.focus();
    messageEl.classList.remove('correct','wrong');
    messageEl.textContent = 'Previous Guesses: ';
    messageEl.appendChild(prevListEl);
    if (resetGuesses) {
      attempts = 0;
      previousGuesses = [];
      attemptCountEl.textContent = attempts;
      prevListEl.textContent = '—';
    } else {
      attemptCountEl.textContent = attempts;
      prevListEl.textContent = previousGuesses.length ? previousGuesses.join(', ') : '—';
    }
  }

  function updateUIOnGuess(guess) {
    attempts += 1;
    attemptCountEl.textContent = attempts;
    previousGuesses.push(guess);
    // Keep only the last 3 guesses
    if (previousGuesses.length > 3) {
      previousGuesses = previousGuesses.slice(-3);
    }
    prevListEl.textContent = previousGuesses.join(', ');

    // Save progress to local storage
    localStorage.setItem('previousGuesses', JSON.stringify(previousGuesses));
    localStorage.setItem('attempts', attempts);
  }

  function showFeedback(text, type) {
  // Show feedback and previous guesses together
  messageEl.classList.remove('correct','wrong');
  if (type === 'correct') messageEl.classList.add('correct');
  if (type === 'wrong') messageEl.classList.add('wrong');
  // Build feedback and guesses HTML
  const feedbackHtml = `<div>${text}</div>`;
  const guessesHtml = `<div>Previous Guesses: <span id="prev-list">${previousGuesses.length ? previousGuesses.join(', ') : '—'}</span></div>`;
  messageEl.innerHTML = feedbackHtml + guessesHtml;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (finished) return;

    if (attempts >= 10) {
      showFeedback('Maximum of 10 trials reached. Game over!', 'wrong');
      finished = true;
      input.disabled = true;
      submitBtn.disabled = true;
      return;
    }

    const guess = Number(input.value);
    if (!input.value || Number.isNaN(guess) || guess < 1 || guess > 100) {
      showFeedback('Enter a valid number between 1 and 100.', 'wrong');
      return;
    }

    updateUIOnGuess(guess);

    if (guess === secretNumber) {
      showFeedback(`Correct! The number was ${secretNumber} in ${attempts} tries.`, 'correct');
      finished = true;
      input.disabled = true;
      submitBtn.disabled = true;
      return;
    }

    showFeedback(guess < secretNumber ? 'Too low!' : 'Too high!', 'wrong');
    input.value = '';
    input.focus();
  });

  resetBtn.addEventListener('click', () => {
  localStorage.removeItem('previousGuesses');
  localStorage.removeItem('attempts');
  attempts = 0;
  previousGuesses = [];
  newGame(true);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitBtn.click();
    }
  });

  // 🔥 Restore saved guesses (if any)
  const savedGuesses = JSON.parse(localStorage.getItem('previousGuesses')) || [];
  const savedAttempts = parseInt(localStorage.getItem('attempts')) || 0;

  if (savedGuesses.length > 0) {
    previousGuesses = savedGuesses;
    attempts = savedAttempts;
  }

  newGame(false);
})();
