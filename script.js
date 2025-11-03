(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W/2, cy = H/2;

  const platformR = 220;
  const wheelAngles = [0, 120, 240].map(a => a * Math.PI/180);
  const wheelPos = wheelAngles.map((theta) => ({
    x: cx + (platformR-40)*Math.cos(theta),
    y: cy + (platformR-40)*Math.sin(theta),
    theta
  }));

  let userInput = {x:0, y:0};
  const maxUserSpeed = 2.2;
  const surface = {vx:0, vy:0};
  const r = 0.05;
  const wheelOmega = [0,0,0];
  const wheelRotation = [0,0,0];

  const userVelEl = document.getElementById('userVel');
  const surfVelEl = document.getElementById('surfVel');
  const wEls = [document.getElementById('w0'), document.getElementById('w1'), document.getElementById('w2')];
  const fEls = [document.getElementById('f0'), document.getElementById('f1'), document.getElementById('f2')];

  const keys = {};
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  function readInput() {
    let vx = 0, vy = 0;
    if (keys['w'] || keys['arrowup']) vy -= 1;
    if (keys['s'] || keys['arrowdown']) vy += 1;
    if (keys['a'] || keys['arrowleft']) vx -= 1;
    if (keys['d'] || keys['arrowright']) vx += 1;
    const mag = Math.hypot(vx, vy);
    if (mag > 0) { vx /= mag; vy /= mag; }
    const multiplier = keys['shift'] ? 1.8 : 1;
    userInput.x = vx * maxUserSpeed * multiplier;
    userInput.y = vy * maxUserSpeed * multiplier;
  }

  function updateSurface(dt) {
    const K = 1.0;
    const desiredVx = -K * userInput.x;
    const desiredVy = -K * userInput.y;
    const tau = 0.12;
    surface.vx += (desiredVx - surface.vx) * Math.min(1, dt / tau);
    surface.vy += (desiredVy - surface.vy) * Math.min(1, dt / tau);
  }

  function computeWheelOmegas() {
    for (let i=0;i<3;i++){
      const th = wheelAngles[i];
      const vi = surface.vx * Math.cos(th) + surface.vy * Math.sin(th);
      wheelOmega[i] = vi / r;
    }
  }

  function drawPlatform(offsetX, offsetY) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, platformR+6, 0, Math.PI*2);
    ctx.fillStyle = '#061422';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, platformR-6, 0, Math.PI*2);
    ctx.clip();

    const step = 16;
    for (let x = -platformR-100; x < platformR+100; x += step) {
      for (let y = -platformR-100; y < platformR+100; y += step) {
        const px = cx + x + (offsetX % step);
        const py = cy + y + (offsetY % step);
        if ((px-cx)**2 + (py-cy)**2 < (platformR-20)**2) {
          const s = 3;
          ctx.fillStyle = 'rgba(0,200,170,0.08)';
          ctx.fillRect(px - s/2, py - s/2, s, s);
        }
      }
    }

    ctx.fillStyle = '#00e6c4';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, platformR, 0, Math.PI*2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.stroke();
    ctx.restore();
  }

  function drawWheels() {
    for (let i=0;i<3;i++){
      const wp = wheelPos[i];
      ctx.save();
      ctx.translate(wp.x, wp.y);
      ctx.rotate(wheelRotation[i]);
      ctx.beginPath();
      ctx.arc(0,0,24,0,Math.PI*2);
      ctx.fillStyle = '#0c2a2a';
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      for (let s=0;s<8;s++){
        const a = s*Math.PI/4;
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(Math.cos(a)*18, Math.sin(a)*18);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0,0,6,0,Math.PI*2);
      ctx.fillStyle = '#05353a';
      ctx.fill();
      ctx.restore();
    }
  }

  let last = performance.now();
  let textureOffsetX = 0, textureOffsetY = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last)/1000);
    last = now;

    readInput();
    updateSurface(dt);
    computeWheelOmegas();

    for (let i=0;i<3;i++){
      const visualScale = 0.0125;
      wheelRotation[i] += wheelOmega[i] * dt * visualScale;
    }

    const pxPerUnit = 40;
    textureOffsetX += surface.vx * pxPerUnit * dt;
    textureOffsetY += surface.vy * pxPerUnit * dt;

    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#061020';
    ctx.fillRect(0,0,W,H);
    drawPlatform(textureOffsetX, textureOffsetY);
    drawWheels();

    userVelEl.textContent = `${userInput.x.toFixed(2)} , ${userInput.y.toFixed(2)}`;
    surfVelEl.textContent = `${surface.vx.toFixed(2)} , ${surface.vy.toFixed(2)}`;
    for (let i=0;i<3;i++){
      const om = wheelOmega[i];
      wEls[i].textContent = om.toFixed(0);
      const p = Math.min(1, Math.abs(om) / 4000);
      fEls[i].style.width = (p*100) + '%';
    }

    requestAnimationFrame(frame);
  }

  last = performance.now();
  requestAnimationFrame(frame);
})();
