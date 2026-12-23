export function startSnow(canvas) {
  const context = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let frame = 0;
  let flakes = [];

  function createFlake(initial = true) {
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -8,
      radius: 1.2 + Math.random() * 2.4,
      speed: 0.24 + Math.random() * 0.62,
      drift: -0.18 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.45 + Math.random() * 0.45,
    };
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (nextWidth === width && nextHeight === height && flakes.length > 0) return;
    width = nextWidth;
    height = nextHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = width < 600 ? 34 : 64;
    flakes = Array.from({ length: count }, () => createFlake());
  }

  function draw(time = 0) {
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      if (!reduceMotion.matches) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(time / 1600 + flake.phase) * 0.12;
        if (flake.y > height + 8 || flake.x < -12 || flake.x > width + 12) {
          Object.assign(flake, createFlake(false));
        }
      }
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 250, 238, ${flake.opacity})`;
      context.fill();
    }
    if (!reduceMotion.matches) frame = requestAnimationFrame(draw);
  }

  function restart() {
    cancelAnimationFrame(frame);
    draw();
  }

  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  reduceMotion.addEventListener('change', restart);
}
