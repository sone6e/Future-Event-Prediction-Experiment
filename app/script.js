/**
 * Future Event Prediction Experiment
 * ------------------------------------
 * Recoleccion de datos para evaluar capacidad predictiva
 * sobre eventos aleatorios generados post-prediccion.
 */

const COLORS = ['Rojo', 'Azul', 'Verde', 'Amarillo'];
const STORAGE_KEY = 'fep_attempts';
const SESSION_KEY = 'fep_session_id';
const GOAL = 5000;

const colorClassMap = {
    'Rojo': 'red',
    'Azul': 'blue',
    'Verde': 'green',
    'Amarillo': 'yellow'
};

let selectedColor = null;
let selectedState = 'normal';
let roundStartTime = null;

// --- DOM Elements ---
const colorBtns = document.querySelectorAll('.color-btn');
const confidenceSlider = document.getElementById('confidence-slider');
const confidenceValue = document.getElementById('confidence-value');
const generateBtn = document.getElementById('generate-btn');
const resultSection = document.getElementById('result-section');
const resultCard = document.getElementById('result-card');
const predictionCircle = document.getElementById('prediction-circle');
const predictionName = document.getElementById('prediction-name');
const actualCircle = document.getElementById('actual-circle');
const actualName = document.getElementById('actual-name');
const resultMessage = document.getElementById('result-message');
const sessionIdEl = document.getElementById('session-id');
const totalAttemptsEl = document.getElementById('total-attempts');
const sessionAttemptsEl = document.getElementById('session-attempts');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const newSessionBtn = document.getElementById('new-session-btn');
const exportBtn = document.getElementById('export-btn');
const stateBtns = document.querySelectorAll('.state-btn');

// --- Session Management ---
function getSessionId() {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
        id = '1';
        localStorage.setItem(SESSION_KEY, id);
    }
    return parseInt(id, 10);
}

function incrementSession() {
    const current = getSessionId();
    const next = current + 1;
    localStorage.setItem(SESSION_KEY, next.toString());
    return next;
}

// --- Data Management ---
function getAttempts() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch (_e) {
        return [];
    }
}

function saveAttempt(attempt) {
    const attempts = getAttempts();
    attempts.push(attempt);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
}

function getSessionAttemptCount(sessionId) {
    return getAttempts().filter(a => a.session_id === sessionId).length;
}

// --- Random Color Generation (CSPRNG) ---
function generateRandomColor() {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const index = array[0] % COLORS.length;
    return COLORS[index];
}

// --- UI Updates ---
function updateStats() {
    const attempts = getAttempts();
    const sessionId = getSessionId();
    const sessionCount = getSessionAttemptCount(sessionId);
    const total = attempts.length;
    const pct = Math.min((total / GOAL) * 100, 100);

    sessionIdEl.textContent = sessionId;
    totalAttemptsEl.textContent = total;
    sessionAttemptsEl.textContent = sessionCount;
    progressBar.style.width = pct.toFixed(1) + '%';
    progressText.textContent = pct.toFixed(1) + '%';
}

function resetSelection() {
    selectedColor = null;
    colorBtns.forEach(btn => btn.classList.remove('selected'));
    generateBtn.disabled = true;
    resultSection.classList.add('hidden');
    resultCard.classList.remove('correct', 'incorrect');
}

function setColorCircle(circleEl, color) {
    circleEl.className = 'result-circle ' + colorClassMap[color];
}

// --- Event Handlers ---
colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedColor = btn.dataset.color;
        if (!roundStartTime) roundStartTime = performance.now();
        generateBtn.disabled = false;
        resultSection.classList.add('hidden');
    });
});

stateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        stateBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedState = btn.dataset.state;
    });
});

confidenceSlider.addEventListener('input', () => {
    confidenceValue.textContent = confidenceSlider.value;
});

generateBtn.addEventListener('click', () => {
    if (!selectedColor) return;

    const prediction = selectedColor;
    const confidence = parseInt(confidenceSlider.value, 10);
    const reactionTime = roundStartTime ? Math.round(performance.now() - roundStartTime) : 0;

    // Color se genera DESPUES de la eleccion
    const actualColor = generateRandomColor();

    const correct = prediction === actualColor;

    const attempt = {
        timestamp: new Date().toISOString(),
        session_id: getSessionId(),
        prediction: prediction,
        confidence: confidence,
        mental_state: selectedState,
        reaction_time_ms: reactionTime,
        actual_color: actualColor,
        correct: correct ? 1 : 0
    };

    saveAttempt(attempt);

    // Show result
    setColorCircle(predictionCircle, prediction);
    predictionName.textContent = prediction;
    setColorCircle(actualCircle, actualColor);
    actualName.textContent = actualColor;

    resultCard.classList.remove('correct', 'incorrect');
    resultCard.classList.add(correct ? 'correct' : 'incorrect');
    resultMessage.className = 'result-message ' + (correct ? 'correct' : 'incorrect');
    resultMessage.textContent = correct ? 'Acierto!' : 'Fallo';

    resultSection.classList.remove('hidden');

    updateStats();

    // Reset for next attempt (keep slider and state, deselect color)
    colorBtns.forEach(b => b.classList.remove('selected'));
    selectedColor = null;
    roundStartTime = null;
    generateBtn.disabled = true;
});

newSessionBtn.addEventListener('click', () => {
    const newId = incrementSession();
    resetSelection();
    updateStats();
});

exportBtn.addEventListener('click', () => {
    const attempts = getAttempts();
    if (attempts.length === 0) {
        alert('No hay datos para exportar.');
        return;
    }

    const headers = ['timestamp', 'session_id', 'prediction', 'confidence', 'mental_state', 'reaction_time_ms', 'actual_color', 'correct'];
    const rows = attempts.map(a =>
        headers.map(h => a[h]).join(',')
    );
    const csv = headers.join(',') + '\n' + rows.join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'attempts_' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
});

// --- Init ---
updateStats();
