(() => {
  const c = document.querySelector('.fibers');
  if (!c) return;
  const x = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['43,168,224', '143,209,138', '43,168,224'];
  const count = innerWidth < 700 ? 4 : 7;
  const lines = Array.from({ length: count }, (_, i) => ({
    y: (i + 0.5) / count,
    amp: 0.05 + Math.random() * 0.08,
    freq: 0.6 + Math.random() * 1.1,
    phase: Math.random() * 6.28,
    drift: 0.12 + Math.random() * 0.2,
    start: Math.random(),
    speed: 0.05 + Math.random() * 0.06,
    color: colors[i % 3],
  }));
  let W, H, D, raf;

  const resize = () => {
    D = Math.min(devicePixelRatio || 1, 2);
    W = c.width = c.offsetWidth * D;
    H = c.height = c.offsetHeight * D;
    if (still) draw(0);
  };
  const yAt = (l, u, t) => (l.y + Math.sin(u * l.freq * 3 + l.phase + t * l.drift) * l.amp) * H;

  function draw(ms) {
    const t = ms / 1000;
    x.clearRect(0, 0, W, H);
    for (const l of lines) {
      x.beginPath();
      for (let i = 0; i <= 50; i++) x[i ? 'lineTo' : 'moveTo']((i / 50) * W, yAt(l, i / 50, t));
      x.strokeStyle = `rgba(${l.color},.16)`;
      x.lineWidth = 1.6 * D;
      x.stroke();
      const head = (t * l.speed + l.start) % 1.25;
      for (let k = 0; k < 12; k++) {
        const u = head - k * 0.008;
        if (u < 0 || u > 1) continue;
        x.beginPath();
        x.arc(u * W, yAt(l, u, t), (3.2 - k * 0.2) * D, 0, 6.3);
        x.fillStyle = `rgba(${l.color},${0.8 - k * 0.06})`;
        x.fill();
        if (!k) {
          x.beginPath();
          x.arc(u * W, yAt(l, u, t), 9 * D, 0, 6.3);
          x.fillStyle = `rgba(${l.color},.18)`;
          x.fill();
        }
      }
    }
    if (!still) raf = requestAnimationFrame(draw);
  }

  resize();
  new ResizeObserver(resize).observe(c);
  if (!still) {

    let seen = true;
    const run = () => {
      cancelAnimationFrame(raf);
      if (seen && !document.hidden) raf = requestAnimationFrame(draw);
    };
    new IntersectionObserver(([e]) => ((seen = e.isIntersecting), run())).observe(c);
    document.addEventListener('visibilitychange', run);
  }
})();
