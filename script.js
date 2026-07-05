// ---- Live clock ----
const clockEl = document.getElementById('clock');
function updateClock(){
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2,'0');
  const s = String(now.getSeconds()).padStart(2,'0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12; if(h === 0) h = 12;
  clockEl.textContent = `${String(h).padStart(2,'0')}:${m}:${s} ${ampm}`;
}
updateClock();
setInterval(updateClock, 1000);

// ---- Stopwatch state ----
let running = false;
let startTime = 0;        // performance.now() at (re)start
let elapsedBeforePause = 0; // ms accumulated
let rafId = null;
let laps = []; // { splitMs, totalMs }

const mainTimeEl = document.getElementById('mainTime');
const csTimeEl = document.getElementById('csTime');
const stateLabelEl = document.getElementById('stateLabel');
const ringSweep = document.getElementById('ringSweep');
const startBtn = document.getElementById('startBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsList = document.getElementById('lapsList');
const emptyLaps = document.getElementById('emptyLaps');
const copyBtn = document.getElementById('copyBtn');

const CIRC = 2 * Math.PI * 118; // ~741.4

function formatTime(ms){
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const min = totalMin % 60;
  const hrs = Math.floor(totalMin / 60);
  const main = hrs > 0
    ? `${String(hrs).padStart(2,'0')}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
    : `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  return { main, cs: String(cs).padStart(2,'0') };
}

function currentElapsed(){
  return running ? (elapsedBeforePause + (performance.now() - startTime)) : elapsedBeforePause;
}

function render(){
  const elapsed = currentElapsed();
  const { main, cs } = formatTime(elapsed);
  mainTimeEl.textContent = main;
  csTimeEl.textContent = '.' + cs;

  const progress = (elapsed % 60000) / 60000; // sweep per minute
  ringSweep.style.strokeDashoffset = String(CIRC * (1 - progress));

  if(running){
    rafId = requestAnimationFrame(render);
  }
}

function setButtonsState(){
  startBtn.textContent = running ? 'Pause' : (elapsedBeforePause > 0 ? 'Resume' : 'Start');
  startBtn.classList.toggle('is-running', running);
  lapBtn.disabled = !running;
  resetBtn.disabled = running || elapsedBeforePause === 0;
  stateLabelEl.textContent = running ? 'Running' : (elapsedBeforePause > 0 ? 'Paused' : 'Ready');
  stateLabelEl.classList.toggle('running', running);
  ringSweep.classList.toggle('paused', !running);
  copyBtn.style.display = laps.length > 0 ? 'inline-block' : 'none';
}

function start(){
  if(running) return;
  running = true;
  startTime = performance.now();
  setButtonsState();
  render();
}

function pause(){
  if(!running) return;
  running = false;
  elapsedBeforePause += performance.now() - startTime;
  cancelAnimationFrame(rafId);
  setButtonsState();
  render();
}

function toggleStartPause(){
  running ? pause() : start();
}

function reset(){
  if(running) return;
  running = false;
  elapsedBeforePause = 0;
  laps = [];
  cancelAnimationFrame(rafId);
  renderLaps();
  render();
  setButtonsState();
}

function addLap(){
  if(!running) return;
  const total = currentElapsed();
  const prevTotal = laps.length ? laps[laps.length - 1].totalMs : 0;
  const split = total - prevTotal;
  laps.push({ splitMs: split, totalMs: total });
  renderLaps();
  setButtonsState();
}

function renderLaps(){
  lapsList.innerHTML = '';
  if(laps.length === 0){
    lapsList.appendChild(emptyLaps);
    copyBtn.style.display = 'none';
    return;
  }

  const splits = laps.map(l => l.splitMs);
  const fastest = Math.min(...splits);
  const slowest = Math.max(...splits);
  const showExtremes = laps.length > 1;

  // newest first
  for(let i = laps.length - 1; i >= 0; i--){
    const lap = laps[i];
    const row = document.createElement('div');
    row.className = 'lap-row';
    if(showExtremes && lap.splitMs === fastest) row.classList.add('fastest');
    if(showExtremes && lap.splitMs === slowest) row.classList.add('slowest');

    const idx = document.createElement('div');
    idx.className = 'idx';
    idx.textContent = 'L' + (i + 1);

    const split = document.createElement('div');
    split.className = 'split';
    split.textContent = formatLapTime(lap.splitMs);

    const total = document.createElement('div');
    total.className = 'total';
    total.textContent = formatLapTime(lap.totalMs);

    row.appendChild(idx);
    row.appendChild(split);
    row.appendChild(total);
    lapsList.appendChild(row);
  }
  copyBtn.style.display = 'inline-block';
}

function formatLapTime(ms){
  const { main, cs } = formatTime(ms);
  return `${main}.${cs}`;
}

copyBtn.addEventListener('click', async () => {
  const lines = laps.map((l, i) => `Lap ${i+1}: split ${formatLapTime(l.splitMs)} | total ${formatLapTime(l.totalMs)}`);
  const text = lines.join('\n');
  try{
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  }catch(e){
    copyBtn.textContent = 'Failed';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  }
});

startBtn.addEventListener('click', toggleStartPause);
lapBtn.addEventListener('click', addLap);
resetBtn.addEventListener('click', reset);

document.addEventListener('keydown', (e) => {
  if(e.code === 'Space'){ e.preventDefault(); toggleStartPause(); }
  else if(e.key === 'l' || e.key === 'L'){ addLap(); }
  else if(e.key === 'r' || e.key === 'R'){ reset(); }
});

// init
setButtonsState();
render();
