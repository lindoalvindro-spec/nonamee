import React, { useEffect, useRef } from 'react';

const PALETTES = [
  ['#ffffff', '#e5e5e5', '#d4d4d4', '#a3a3a3'], // Pure Starlight Silver
  ['#ffffff', '#fde68a', '#ffd166', '#e5e5e5'], // Champagne White Gold
  ['#f5f5f5', '#d4d4d4', '#a3a3a3', '#737373'], // Platinum Monochrome
  ['#fff8dc', '#e5e7eb', '#ffffff', '#cbd5e1'], // Pearl & Silver
  ['#ffffff', '#cbd5e1', '#94a3b8', '#e5e5e5'], // Ice Silver
  ['#fde68a', '#ffffff', '#d4d4d4', '#fbbf24'], // Warm Midnight Gold
];

const MAX_PARTICLES = 700;
const MAX_ROCKETS = 10;

let sharedAudioCtx = null;

const getAudioContext = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
};

const playFireworkBurstSound = (intensity = 0.6) => {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // Soft low thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.24);
    oscGain.gain.setValueAtTime(0.08 * intensity, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);

    // Filtered noise crackle
    const duration = 0.28 + Math.random() * 0.18;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (bufferSize * 0.24));
      const crackle = Math.random() > 0.88 ? 1.5 : 0.7;
      data[i] = (Math.random() * 2 - 1) * env * crackle;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.random() * 900;
    filter.Q.value = 0.75;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
};

export default function FireworksCanvas({
  active = true,
  intensity = 'ambient', // 'ambient' | 'celebration' | 'finale'
  interactive = false,
  burstSignal = 0,
  soundEnabled = false,
  style = {},
  className = '',
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    rockets: [],
    particles: [],
    width: 0,
    height: 0,
    lastLaunch: 0,
    soundEnabled: false,
    intensity: 'ambient',
  });
  const launchVolleyRef = useRef(null);

  useEffect(() => {
    stateRef.current.soundEnabled = soundEnabled;
    stateRef.current.intensity = intensity;
  }, [soundEnabled, intensity]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st = stateRef.current;
    st.rockets = [];
    st.particles = [];
    st.lastLaunch = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      if (w === 0 || h === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.width = w;
      st.height = h;
    };

    resize();
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }

    const pickPalette = () => PALETTES[Math.floor(Math.random() * PALETTES.length)];

    const pickBurstType = (forced) => {
      if (forced) return forced;
      const r = Math.random();
      if (r < 0.34) return 'peony';
      if (r < 0.56) return 'willow';
      if (r < 0.76) return 'doubleRing';
      if (r < 0.9) return 'sparkle';
      return 'heart';
    };

    const spawnBurst = (x, y, forcedType = null, forcedPalette = null) => {
      const palette = forcedPalette || pickPalette();
      const type = pickBurstType(forcedType);
      const scale = prefersReducedMotion ? 0.55 : st.intensity === 'finale' ? 1.15 : 0.95;

      const pushParticle = (p) => {
        if (st.particles.length >= MAX_PARTICLES) {
          st.particles.shift();
        }
        st.particles.push(p);
      };

      if (type === 'heart') {
        const count = Math.round(46 * scale);
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const speed = (0.14 + Math.random() * 0.04) * scale;
          pushParticle({
            x,
            y,
            vx: hx * speed,
            vy: hy * speed,
            color: palette[i % palette.length],
            alpha: 1,
            decay: 0.011 + Math.random() * 0.005,
            size: 2.2 + Math.random() * 1.4,
            gravity: 0.032,
            friction: 0.975,
            twinkle: true,
            trail: [],
          });
        }
      } else if (type === 'doubleRing') {
        const outerCount = Math.round(42 * scale);
        const innerCount = Math.round(22 * scale);
        const cOuter = palette[0];
        const cInner = palette[1];
        for (let i = 0; i < outerCount; i++) {
          const angle = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const speed = (3.4 + Math.random() * 0.5) * scale;
          pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 3 === 0 ? '#ffffff' : cOuter,
            alpha: 1,
            decay: 0.014 + Math.random() * 0.005,
            size: 2.2 + Math.random() * 1,
            gravity: 0.045,
            friction: 0.968,
            twinkle: false,
            trail: [],
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (i / innerCount) * Math.PI * 2;
          const speed = (1.7 + Math.random() * 0.3) * scale;
          pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: cInner,
            alpha: 1,
            decay: 0.016 + Math.random() * 0.006,
            size: 2 + Math.random() * 0.9,
            gravity: 0.04,
            friction: 0.965,
            twinkle: true,
            trail: [],
          });
        }
      } else if (type === 'willow') {
        const count = Math.round(48 * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.2 + Math.random() * 2.8) * scale;
          pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 4 === 0 ? '#fff8dc' : '#ffd166',
            alpha: 1,
            decay: 0.0085 + Math.random() * 0.004,
            size: 1.9 + Math.random() * 1.1,
            gravity: 0.072,
            friction: 0.968,
            twinkle: true,
            trail: [],
          });
        }
      } else {
        const isSparkle = type === 'sparkle';
        const count = Math.round((isSparkle ? 44 : 52) * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.1 + Math.random() * 3.4) * scale;
          pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: palette[Math.floor(Math.random() * palette.length)],
            alpha: 1,
            decay: isSparkle ? 0.011 + Math.random() * 0.007 : 0.013 + Math.random() * 0.007,
            size: (isSparkle ? 2.1 : 1.8) + Math.random() * 1.6,
            gravity: 0.048,
            friction: 0.966,
            twinkle: isSparkle || i % 3 === 0,
            trail: [],
          });
        }
      }

      // Bright center flash ring
      pushParticle({
        x,
        y,
        vx: 0,
        vy: 0,
        color: '#ffffff',
        alpha: 0.95,
        decay: 0.085,
        size: 16 * scale,
        gravity: 0,
        friction: 1,
        flash: true,
        trail: [],
      });

      if (st.soundEnabled) {
        playFireworkBurstSound(st.intensity === 'finale' ? 0.95 : 0.55);
      }
    };

    const launchRocket = (targetX = null, targetY = null, forcedType = null) => {
      if (st.width <= 0 || st.height <= 0) return;
      if (st.rockets.length >= MAX_ROCKETS) return;
      const palette = pickPalette();
      const tx =
        targetX !== null ? targetX : st.width * (0.14 + Math.random() * 0.72);
      const ty =
        targetY !== null ? targetY : st.height * (0.14 + Math.random() * 0.36);
      const sx =
        targetX !== null
          ? targetX + (Math.random() - 0.5) * 44
          : tx + (Math.random() - 0.5) * 90;
      const sy = st.height + 10;

      const distY = Math.max(80, sy - ty);
      const frames = 28 + Math.random() * 14;
      const vy = -(distY / frames) * 1.15;
      const vx = (tx - sx) / frames;

      st.rockets.push({
        x: sx,
        y: sy,
        vx,
        vy,
        targetY: ty,
        color: palette[0],
        palette,
        burstType: forcedType,
        trail: [],
      });
    };

    launchVolleyRef.current = (count = 3, includeHeart = true) => {
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          const isHeart = includeHeart && i === Math.floor(count / 2);
          const x = st.width * (0.16 + ((i + 0.5) / count) * 0.68 + (Math.random() - 0.5) * 0.08);
          const y = st.height * (0.16 + Math.random() * 0.28);
          launchRocket(
            Math.max(40, Math.min(st.width - 40, x)),
            Math.max(50, Math.min(st.height * 0.58, y)),
            isHeart ? 'heart' : null
          );
        }, i * 180);
      }
    };

    // Initial celebratory spark so user sees petasan right away
    const initTimer = window.setTimeout(() => {
      if (st.intensity === 'finale') {
        launchVolleyRef.current(4, true);
      } else if (st.intensity === 'celebration') {
        launchVolleyRef.current(2, false);
      } else {
        launchRocket();
      }
    }, 260);

    let rafId = 0;
    const tick = (now) => {
      const w = st.width;
      const h = st.height;

      if (w > 0 && h > 0) {
        // Transparent fade trail so canvas works on any background
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = st.intensity === 'finale' ? 'rgba(0, 0, 0, 0.14)' : 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, w, h);

        ctx.globalCompositeOperation = 'lighter';

        const cadence = prefersReducedMotion
          ? 2800
          : st.intensity === 'finale'
            ? 620
            : st.intensity === 'celebration'
              ? 1250
              : 2100;

        if (now - st.lastLaunch > cadence + Math.random() * 450) {
          st.lastLaunch = now;
          launchRocket();
          if (st.intensity === 'finale' && Math.random() > 0.48) {
            launchRocket();
          }
        }

        // Update & draw launching rockets
        for (let i = st.rockets.length - 1; i >= 0; i--) {
          const r = st.rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.985;

          // Draw trail
          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let t = 1; t < r.trail.length; t++) {
              ctx.lineTo(r.trail[t].x, r.trail[t].y);
            }
            ctx.strokeStyle = 'rgba(255, 224, 150, 0.72)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          // Glowing head
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = '#fff8dc';
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -0.8) {
            spawnBurst(r.x, r.y, r.burstType, r.palette);
            st.rockets.splice(i, 1);
          }
        }

        // Update & draw burst particles
        for (let i = st.particles.length - 1; i >= 0; i--) {
          const p = st.particles[i];
          if (p.flash) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, 'rgba(229, 229, 229, 0.55)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            p.alpha -= p.decay;
            p.size *= 1.07;
            if (p.alpha <= 0.02) st.particles.splice(i, 1);
            continue;
          }

          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          p.vx *= p.friction;
          p.vy = p.vy * p.friction + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;

          if (p.alpha <= 0.02) {
            st.particles.splice(i, 1);
            continue;
          }

          const twinkleFactor = p.twinkle ? 0.55 + Math.random() * 0.45 : 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha * twinkleFactor);

          if (p.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let t = 1; t < p.trail.length; t++) {
              ctx.lineTo(p.trail[t].x, p.trail[t].y);
            }
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(0.8, p.size * 0.65);
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(initTimer);
      window.cancelAnimationFrame(rafId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', resize);
      }
      launchVolleyRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (burstSignal > 0 && launchVolleyRef.current) {
      launchVolleyRef.current(intensity === 'finale' ? 5 : 3, true);
    }
  }, [burstSignal, intensity]);

  const handlePointerDown = (e) => {
    if (!interactive || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const st = stateRef.current;
    if (st.rockets.length < MAX_ROCKETS) {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const sy = st.height + 10;
      const distY = Math.max(60, sy - y);
      const frames = 22 + Math.random() * 8;
      st.rockets.push({
        x: x + (Math.random() - 0.5) * 30,
        y: sy,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(distY / frames) * 1.15,
        targetY: Math.max(36, Math.min(st.height * 0.72, y)),
        color: palette[0],
        palette,
        burstType: Math.random() > 0.7 ? 'heart' : null,
        trail: [],
      });
    }
  };

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className={className}
      onPointerDown={interactive ? handlePointerDown : undefined}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: interactive ? 'auto' : 'none',
        cursor: interactive ? 'crosshair' : 'default',
        ...style,
      }}
    />
  );
}
