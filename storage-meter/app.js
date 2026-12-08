(() => {
  "use strict";

  const CAPACITY = 10;
  const COLORS = ["#3b82f6", "#22c55e", "#ec4899", "#8b5cf6", "#06b6d4", "#facc15", "#9ca3af", "#f97316", "#ef4444"];
  const WEIGHTS = [.12, .10, .13, .13, .10, .10, .11, .10, .11];
  const ITEMS = [
    ["sleep_hours_per_night", "Sleep", "☾", v => `${v} hrs`],
    ["physical_activity_hours", "Movement", "✳", v => `${v} hrs`],
    ["study_hours", "Study", "▤", v => `${v} hrs`],
    ["avg_daily_usage_hours", "Screen time", "◉", v => `${v} hrs`],
    ["daily_unlocks", "Phone checks", "⌁", v => `${v} / day`],
    ["stress_level", "Stress", "◇", v => v],
    ["most_used_platform", "Platform", "◎", v => v],
    ["purpose_of_use", "Purpose", "↗", v => v],
    ["academic_level", "Study level", "◌", v => v],
  ];

  const $ = id => document.getElementById(id);
  const total = $("total"), status = $("status"), msg = $("msg"), action = $("action");
  const rescan = $("rescan"), legend = $("legend"), canvas = $("bar"), wrap = $("barwrap");
  const ctx = canvas.getContext("2d");
  legend.innerHTML = ITEMS.map((item, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="ic" style="color:${COLORS[i]}">${item[2]}</span><span class="nm">${item[1]}</span><span class="v">—</span>`;
    return li.outerHTML;
  }).join("");
  const valueCells = [...legend.querySelectorAll(".v")];

  let score = 0, targetScore = 0, payload = null, mode = "idle", animation = 0;
  let width = 0, dpr = 1;
  const particles = [];
  let previousFillX = 0;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const hash = (a, b, c) => {
    let x = Math.imul((a * 374761393 + b * 668265263 + c * 2147483647) | 0, 1274126177);
    x ^= x >>> 13; x = Math.imul(x, 1103515245); x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  };
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const rgba = (hex, alpha) => { const [r,g,b] = rgb(hex); return `rgba(${r},${g},${b},${alpha})`; };

  function resize() {
    const box = wrap.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(score, mode === "loading");
  }

  function paint(value, loading = false) {
    const h = wrap.clientHeight;
    if (!width || !h) return;
    ctx.clearRect(0, 0, width, h);
    const top = 40, rows = 14, pitch = 5.5, cell = 3.4, pad = 3;
    const barHeight = rows * pitch + pad * 2 - (pitch - cell);
    const fillWidth = width * clamp(value / CAPACITY, 0, 1);
    const radius = 13;

    if (!loading && fillWidth > previousFillX + 2) {
      const sparks = Math.min(3, Math.ceil((fillWidth - previousFillX) / 4));
      for (let i = 0; i < sparks && particles.length < 110; i++) {
        particles.push({
          x: fillWidth + (Math.random() - .5) * 8,
          y: top + 4 + Math.random() * (barHeight - 8),
          vx: (Math.random() - .5) * 1.5,
          vy: -1.2 - Math.random() * 2.1,
          life: 0,
          max: .45 + Math.random() * .55,
          size: 1.4 + Math.random() * 2,
          color: COLORS[Math.min(COLORS.length - 1, Math.floor(value / CAPACITY * COLORS.length))],
        });
      }
    }
    previousFillX = fillWidth;

    ctx.beginPath(); ctx.roundRect(.5, top + .5, width - 1, barHeight - 1, radius);
    ctx.fillStyle = "rgba(255,255,255,.018)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.045)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(1, top + 1, width - 2, barHeight - 2, radius - 1); ctx.clip();
    for (let x = pad; x < width - pad; x += pitch) for (let r = 0; r < rows; r++) {
      ctx.fillStyle = "rgba(255,255,255,.075)";
      ctx.fillRect(x, top + pad + r * pitch, cell * .7, cell * .7);
    }

    let x = 0;
    WEIGHTS.forEach((weight, i) => {
      const segmentWidth = value * weight * width / CAPACITY;
      const end = x + segmentWidth;
      if (segmentWidth > .7) {
        ctx.fillStyle = rgba(COLORS[i], .14); ctx.fillRect(x, top, segmentWidth, barHeight);
        for (let col = 0, cx = x + pad; cx < end - 1; col++, cx += pitch) {
          for (let row = 0; row < rows; row++) {
            const random = hash(i, col, row);
            const edge = row === 0 || row === rows - 1;
            if (edge || random < .54) {
              const bright = random > .93;
              ctx.globalAlpha = bright ? .95 : .78;
              ctx.fillStyle = COLORS[i];
              ctx.fillRect(cx, top + pad + row * pitch, bright ? 3.2 : cell, bright ? 3.2 : cell);
            }
          }
        }
        ctx.globalAlpha = .88;
        ctx.strokeStyle = COLORS[i]; ctx.lineWidth = 1.3;
        ctx.strokeRect(x + .5, top + .5, Math.max(0, segmentWidth - 1), barHeight - 1);
        ctx.globalAlpha = 1;
      }
      x = end;
    });

    if (loading && fillWidth > 0) {
      const scanX = (performance.now() / 1000 * 92) % fillWidth;
      const shine = ctx.createLinearGradient(scanX - 16, 0, scanX + 16, 0);
      shine.addColorStop(0, "rgba(255,255,255,0)"); shine.addColorStop(.5, "rgba(255,255,255,.9)"); shine.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shine; ctx.fillRect(scanX - 16, top, 32, barHeight);
    } else if (fillWidth > 0) {
      ctx.save(); ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 15;
      ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(fillWidth - 1.5, top + 2, 2, barHeight - 4); ctx.restore();
    }
    ctx.restore();

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1 / 60;
      if (p.life >= p.max) { particles.splice(i, 1); continue; }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += .035;
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 9;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;

    const now = performance.now();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life += .016;
      if (p.life > p.max) { particles.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += .018;
      ctx.globalAlpha = 1 - p.life / p.max; ctx.fillStyle = p.color;
      ctx.shadowColor = p.color; ctx.shadowBlur = 8; ctx.fillRect(p.x, p.y, p.size, p.size); ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  function frame(from, to, duration, loading = false) {
    cancelAnimationFrame(animation);
    const start = performance.now();
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      score = from + (to - from) * eased;
      total.textContent = mode === "idle" ? "—" : score.toFixed(2);
      paint(score, loading);
      if (t < 1 || loading || particles.length) animation = requestAnimationFrame(step);
    };
    animation = requestAnimationFrame(step);
  }

  function displayState(data) {
    mode = data.state || "idle";
    rescan.hidden = !(mode === "result" || mode === "error");
    action.hidden = mode !== "result";
    if (mode === "idle") {
      score = targetScore = 0; payload = null; total.textContent = "—";
      status.textContent = "Complete your check-in to see your signal.";
      msg.classList.remove("muted"); msg.innerHTML = '<span class="ok fade">✓</span><span class="t">Your check-in is informational, not a diagnosis.</span>';
      valueCells.forEach((cell) => cell.textContent = "—");
      frame(0, 0, 1); return;
    }
    if (mode === "loading") {
      mode = "loading"; status.textContent = "Reading your everyday rhythm…";
      msg.classList.add("muted"); msg.innerHTML = '<span class="fade"><i class="spinner"></i><span class="t">Comparing your daily habits.</span></span>';
      frame(0, 5.7, 1300, true); return;
    }
    if (mode === "error") {
      score = 0; total.textContent = "—"; status.textContent = data.label || "Prediction could not be completed";
      msg.classList.remove("muted"); msg.textContent = data.message || "Check your entries and try again.";
      frame(0, 0, 1); return;
    }
    if (mode === "result") {
      payload = data.payload || {}; targetScore = clamp(Number(data.score) || 0, 0, 10);
      status.textContent = `${data.label || "Signal"} · model estimate`;
      msg.classList.remove("muted"); msg.innerHTML = `<span class="ok fade">✓</span><span class="t">${escapeText(data.message || "Your check-in is complete.")}</span>`;
      valueCells.forEach((cell, i) => {
        const [key, , , format] = ITEMS[i];
        const val = payload[key]; cell.textContent = val == null || val === "" ? "—" : format(val);
      });
      score = 0; previousFillX = 0; total.textContent = "0.00"; frame(0, targetScore, 3000); return;
    }
  }

  function escapeText(value) { const node = document.createElement("span"); node.textContent = value; return node.innerHTML; }

  rescan.addEventListener("click", () => parent.postMessage({ type: "mindmeter:action", action: "reset" }, "*"));
  action.addEventListener("click", () => parent.postMessage({ type: "mindmeter:action", action: "reset" }, "*"));
  window.addEventListener("message", event => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.type !== "mindmeter:update") return;
    displayState(event.data);
  });
  window.addEventListener("resize", resize);
  resize(); displayState({ state: "idle" });
})();
