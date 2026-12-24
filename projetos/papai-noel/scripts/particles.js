// Céu da vila em um único canvas e um único laço: neve em três profundidades,
// estrelas no céu que sobra acima da ilustração e uma estrela cadente ocasional.
export function startSky(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, gap = 0;
  let flakes = [], stars = [], shoot = null, nextShoot = 6000;
  let enabled = true, running = false, raf = 0, last = 0;

  // Menos flocos em telas pequenas e aparelhos modestos.
  function budget() {
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
    const area = (w * h) / (390 * 844);
    return Math.round(Math.min(130, Math.max(34, 46 * Math.sqrt(area))) * (weak ? 0.7 : 1));
  }
  function flake(anywhere) {
    const depth = Math.random();            // 0 = longe, 1 = perto
    return {
      x: Math.random() * w, y: anywhere ? Math.random() * h : -10,
      r: 0.7 + depth * depth * 3.1, v: 14 + depth * 46, sway: 6 + depth * 16,
      phase: Math.random() * 6.28, a: 0.35 + depth * 0.55, blur: depth > 0.86
    };
  }
  function resize(newGap = gap) {
    gap = newGap;
    dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: budget() }, () => flake(true));
    stars = gap > 24 ? Array.from({ length: Math.round(Math.min(90, (w * gap) / 5200)) }, () => ({
      x: Math.random() * w, y: Math.random() * gap * 0.96, r: 0.4 + Math.random() * 1.1, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.6
    })) : [];
    if (!running) draw(0, performance.now());
  }
  function draw(dt, now) {
    ctx.clearRect(0, 0, w, h);
    if (!enabled) return;
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(s.p + now * 0.001 * s.s));
      ctx.fillStyle = '#EAF2FF';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }
    if (shoot) {
      shoot.t += dt / 900;
      const x = shoot.x + shoot.dx * shoot.t, y = shoot.y + shoot.dy * shoot.t;
      const g = ctx.createLinearGradient(x, y, x - shoot.dx * 0.22, y - shoot.dy * 0.22);
      g.addColorStop(0, '#FFF4DC'); g.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.globalAlpha = Math.sin(Math.min(1, shoot.t) * Math.PI);
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - shoot.dx * 0.22, y - shoot.dy * 0.22); ctx.stroke();
      if (shoot.t >= 1) shoot = null;
    }
    ctx.fillStyle = '#F5FAFF';
    for (const f of flakes) {
      f.y += f.v * dt / 1000;
      f.phase += dt / 1400;
      const x = f.x + Math.sin(f.phase) * f.sway;
      if (f.y > h + 12) Object.assign(f, flake(false));
      ctx.globalAlpha = f.blur ? f.a * 0.45 : f.a;
      ctx.beginPath(); ctx.arc(x, f.y, f.blur ? f.r * 1.9 : f.r, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop(now) {
    const dt = Math.min(48, now - last); last = now;
    nextShoot -= dt;
    if (nextShoot <= 0 && !shoot) {
      shoot = { x: w * (0.25 + Math.random() * 0.7), y: h * (0.03 + Math.random() * 0.12), dx: -w * (0.25 + Math.random() * 0.2), dy: h * 0.1, t: 0 };
      nextShoot = 9000 + Math.random() * 9000;
    }
    draw(dt, now);
    raf = requestAnimationFrame(loop);
  }
  function setRunning(value) {
    const want = !!value && enabled;
    if (want === running) return;
    running = want;
    cancelAnimationFrame(raf);
    if (running) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  let wanted = false;
  return {
    resize,
    setEnabled(value) { enabled = !!value; if (!enabled) { setRunning(false); draw(0, 0); } else setRunning(wanted); },
    setRunning(value) { wanted = !!value; setRunning(wanted); }
  };
}
