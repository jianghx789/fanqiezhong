let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timerInterval = null;
let isRunning = false;
let currentMode = 'work';

const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;

const display = document.getElementById('timer-display');
const compactDisplay = document.getElementById('compact-timer');
const progressCircle = document.getElementById('progress-circle');
const circumference = 2 * Math.PI * 90;

progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = 0;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateDisplay() {
  const text = formatTime(remainingSeconds);
  display.textContent = text;
  if (compactDisplay) compactDisplay.textContent = text;

  const progress = remainingSeconds / totalSeconds;
  const offset = circumference * (1 - progress);
  progressCircle.style.strokeDashoffset = offset;
}

function playBeep() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5);
  } catch (e) {
    console.log('Audio not available');
  }
}

function onTimerEnd() {
  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;
  playBeep();
  updateButtonStates();
}

function tick() {
  if (remainingSeconds > 0) {
    remainingSeconds--;
    updateDisplay();
  } else {
    onTimerEnd();
  }
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  timerInterval = setInterval(tick, 1000);
  updateButtonStates();
}

function pauseTimer() {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  updateButtonStates();
}

function resetTimer() {
  pauseTimer();
  remainingSeconds = currentMode === 'work' ? WORK_MINUTES * 60 : BREAK_MINUTES * 60;
  totalSeconds = remainingSeconds;
  updateDisplay();
  updateButtonStates();
}

function setMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  resetTimer();
}

function updateButtonStates() {
  const startBtn = document.getElementById('btn-start');
  const pauseBtn = document.getElementById('btn-pause');
  if (startBtn) startBtn.textContent = isRunning ? '进行中' : '开始';
  if (startBtn) startBtn.disabled = isRunning;
  if (pauseBtn) pauseBtn.disabled = !isRunning;
}

async function setFloatingMode() {
  try {
    if (window.__TAURI__) {
      await window.__TAURI__.core.invoke('set_floating_mode');
    }
    document.getElementById('app').classList.add('hidden');
    document.getElementById('compact-app').classList.remove('hidden');
    document.getElementById('btn-float').classList.add('hidden');
    document.getElementById('btn-normal').classList.remove('hidden');
  } catch (e) {
    console.error(e);
  }
}

async function setNormalMode() {
  try {
    if (window.__TAURI__) {
      await window.__TAURI__.core.invoke('set_normal_mode');
    }
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('compact-app').classList.add('hidden');
    document.getElementById('btn-float').classList.remove('hidden');
    document.getElementById('btn-normal').classList.add('hidden');
  } catch (e) {
    console.error(e);
  }
}

// Event listeners
document.getElementById('btn-start')?.addEventListener('click', startTimer);
document.getElementById('btn-pause')?.addEventListener('click', pauseTimer);
document.getElementById('btn-reset')?.addEventListener('click', resetTimer);
document.getElementById('btn-work')?.addEventListener('click', () => setMode('work'));
document.getElementById('btn-break')?.addEventListener('click', () => setMode('break'));
document.getElementById('btn-float')?.addEventListener('click', setFloatingMode);
document.getElementById('btn-normal')?.addEventListener('click', setNormalMode);

document.getElementById('compact-start')?.addEventListener('click', startTimer);
document.getElementById('compact-pause')?.addEventListener('click', pauseTimer);
document.getElementById('compact-normal')?.addEventListener('click', setNormalMode);

// Initialize
updateDisplay();
updateButtonStates();
