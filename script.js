// ── Canvas setup ──
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let painting = false;
let currentColor = '#f0d080';
let brushSize = 5;

ctx.fillStyle = '#0f0810';
ctx.fillRect(0, 0, canvas.width, canvas.height);

canvas.addEventListener('mousedown', e => { painting = true; ctx.beginPath(); draw(e); });
canvas.addEventListener('mousemove', e => { if (painting) draw(e); });
canvas.addEventListener('mouseup', () => { painting = false; ctx.beginPath(); });
canvas.addEventListener('mouseleave', () => { painting = false; ctx.beginPath(); });

// Touch support
canvas.addEventListener('touchstart', e => { e.preventDefault(); painting = true; ctx.beginPath(); draw(e.touches[0]); });
canvas.addEventListener('touchmove', e => { e.preventDefault(); if (painting) draw(e.touches[0]); });
canvas.addEventListener('touchend', () => { painting = false; });

function draw(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  ctx.lineWidth = brushSize;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = currentColor;
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function setColor(btn) {
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentColor = btn.dataset.color;
}

document.getElementById('brush-size').addEventListener('input', e => {
  brushSize = e.target.value;
});

function clearCanvas() {
  ctx.fillStyle = '#0f0810';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  document.getElementById('result-panel').classList.remove('visible');
}

// ── Divination ──
async function divinate() {
  const btn = document.getElementById('oracle-btn');
  const panel = document.getElementById('result-panel');
  const resultText = document.getElementById('result-text');

  btn.disabled = true;

  // Smoke effect
  const smoke = document.createElement('div');
  smoke.className = 'smoke';
  smoke.textContent = '💨';
  btn.style.position = 'relative';
  btn.appendChild(smoke);
  setTimeout(() => smoke.remove(), 1500);

  panel.classList.add('visible');
  resultText.innerHTML = '<div class="loading-dots"><span>●</span><span>●</span><span>●</span></div>';

  // Get canvas image as base64
  const imageData = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageData })
    });

    const data = await response.json();

    if (data.error) {
      resultText.textContent = '⚠️ The oracle is silent: ' + data.error;
    } else {
      resultText.textContent = data.text || 'The stars reveal nothing tonight…';
    }

  } catch (err) {
    resultText.textContent = '⚠️ Connection lost. The veil cannot be pierced.';
  }

  btn.disabled = false;
}
