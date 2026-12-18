// Visual effects: drifting embers behind the table, floating combat
// numbers, spark bursts and screen toasts. All DOM/canvas, no assets.

export function startEmberField(canvas) {
  const ctx = canvas.getContext('2d');
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 0.8 + Math.random() * 2.4,
    vy: 0.12 + Math.random() * 0.4,
    sway: Math.random() * Math.PI * 2,
    hue: 24 + Math.random() * 26,
  }));
  let frame = 0;
  function tick() {
    frame += 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const m of motes) {
      m.y -= m.vy;
      m.x += Math.sin(frame / 46 + m.sway) * 0.24;
      if (m.y < -6) { m.y = canvas.height + 6; m.x = Math.random() * canvas.width; }
      const flicker = 0.45 + 0.4 * Math.sin(frame / 9 + m.sway * 3);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${m.hue}, 95%, 62%, ${flicker})`;
      ctx.shadowColor = `hsla(${m.hue}, 95%, 55%, 0.9)`;
      ctx.shadowBlur = 9;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(tick);
  }
  tick();
}

function stagePoint(el) {
  const stage = document.getElementById('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = stage.width / 1280 || 1;
  return {
    x: (r.left + r.width / 2 - stage.left) / scale,
    y: (r.top + r.height / 2 - stage.top) / scale,
  };
}

export function floatNumber(el, text, kind = '') {
  if (!el) return;
  const { x, y } = stagePoint(el);
  const node = document.createElement('div');
  node.className = `float-num ${kind}`;
  node.textContent = text;
  node.style.left = `${x}px`;
  node.style.top = `${y - 18}px`;
  document.getElementById('fx-layer').appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

export function sparkBurst(el, colour = '#ffb347', count = 16) {
  if (!el) return;
  const { x, y } = stagePoint(el);
  const layer = document.getElementById('fx-layer');
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('div');
    bit.className = 'spark-bit';
    bit.style.background = colour;
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    bit.style.boxShadow = `0 0 8px ${colour}`;
    layer.appendChild(bit);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 42 + Math.random() * 66;
    bit.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * dist - 3}px, ${Math.sin(angle) * dist - 3}px) scale(0.2)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 320, easing: 'cubic-bezier(.2,.8,.3,1)' })
      .onfinish = () => bit.remove();
  }
}

export function confettiEmbers() {
  const layer = document.getElementById('fx-layer');
  const colours = ['#ffb347', '#ff7a2e', '#ffe9a8', '#6fd3ff', '#a8e063', '#d29bff'];
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement('div');
    bit.className = 'spark-bit';
    const colour = colours[i % colours.length];
    bit.style.background = colour;
    bit.style.boxShadow = `0 0 10px ${colour}`;
    bit.style.left = `${140 + Math.random() * 1000}px`;
    bit.style.top = '-12px';
    bit.style.width = `${5 + Math.random() * 6}px`;
    bit.style.height = bit.style.width;
    layer.appendChild(bit);
    bit.animate([
      { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
      { transform: `translateY(${760 + Math.random() * 60}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 0.15 },
    ], { duration: 2100 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.6,.4,1)' })
      .onfinish = () => bit.remove();
  }
}

let toastTimer = null;
export function toast(text, ms = 1150) {
  const node = document.getElementById('toast');
  node.textContent = text;
  node.classList.remove('hidden');
  node.animate([
    { opacity: 0, transform: 'translate(-50%,-50%) scale(0.82)' },
    { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' },
  ], { duration: 220, easing: 'ease-out' });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.add('hidden'), ms);
}
