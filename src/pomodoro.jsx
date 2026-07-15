import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

const DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const MODE_LABEL = { focus: 'Focus', short: 'Short Break', long: 'Long Break' };
const MODE_COLOR = { focus: '#E3543C', short: '#4C7A57', long: '#2F6B4F' };

const INK = '#2B2320';
const LEAF = '#3D6647';
const CARD = '#FFFBF5';
const RING_TRACK = '#F1E7D8';

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/* ---------- Maskot tomat 3D (Three.js) ---------- */
const TomatoMascot3D = React.memo(function TomatoMascot3D({ isRunning, isFocus, celebrate }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ isRunning, isFocus, celebrate });

  useEffect(() => {
    stateRef.current = { isRunning, isFocus, celebrate };
  }, [isRunning, isFocus, celebrate]);

  useEffect(() => {
    const mount = mountRef.current;
    const size = 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.4);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // Lampu
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(3, 4, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffe3cf, 0.45);
    fill.position.set(-4, 0.5, 2);
    scene.add(fill);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    // Bayangan di lantai
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 32),
      new THREE.MeshBasicMaterial({ color: 0x2b2320, transparent: true, opacity: 0.14 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.35;
    scene.add(shadow);

    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    // Badan tomat
    const bodyGeo = new THREE.SphereGeometry(1.35, 48, 32);
    bodyGeo.scale(1, 0.92, 1);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe3543c, roughness: 0.4, metalness: 0.04 });
    bodyGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

    // Kilau lembut
    const glossGeo = new THREE.SphereGeometry(0.32, 16, 16);
    const glossMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 });
    const gloss = new THREE.Mesh(glossGeo, glossMat);
    gloss.scale.set(1, 0.7, 0.4);
    gloss.position.set(-0.55, 0.55, 0.95);
    bodyGroup.add(gloss);

    // Daun kelopak
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3d6647, roughness: 0.55 });
    const leafCount = 5;
    for (let i = 0; i < leafCount; i++) {
      const cone = new THREE.ConeGeometry(0.22, 0.7, 4);
      const mesh = new THREE.Mesh(cone, leafMat);
      const angle = (i / leafCount) * Math.PI * 2;
      mesh.position.set(Math.cos(angle) * 0.32, 1.42, Math.sin(angle) * 0.32);
      mesh.rotation.y = angle;
      mesh.rotation.x = 0.35;
      bodyGroup.add(mesh);
    }
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f5138, roughness: 0.6 })
    );
    stem.position.y = 1.2;
    bodyGroup.add(stem);

    // Pipi merona
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff9a8b, transparent: true, opacity: 0.35 });
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), cheekMat);
      cheek.scale.set(1, 0.7, 0.4);
      cheek.position.set(side * 0.78, -0.18, 0.95);
      bodyGroup.add(cheek);
    });

    // Mata
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2b2320, roughness: 0.5 });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), eyeMat);
    leftEye.position.set(-0.42, 0.18, 1.3);
    const rightEye = leftEye.clone();
    rightEye.position.set(0.42, 0.18, 1.3);
    bodyGroup.add(leftEye, rightEye);

    // Alis (fokus) - mengerucut ke bawah di tengah, kesan serius/mengernyit
    const browMat = new THREE.MeshStandardMaterial({ color: 0x2b2320, roughness: 0.5 });
    const eyebrowLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), browMat);
    eyebrowLeft.position.set(-0.4, 0.42, 1.26);
    eyebrowLeft.rotation.z = -0.35;
    const eyebrowRight = eyebrowLeft.clone();
    eyebrowRight.position.set(0.4, 0.42, 1.26);
    eyebrowRight.rotation.z = 0.35;
    bodyGroup.add(eyebrowLeft, eyebrowRight);

    // Mulut garis tegas (fokus serius) - bar horizontal, lebih besar & jelas
    const mouthO = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.5, 12),
      new THREE.MeshStandardMaterial({ color: 0x2b2320, roughness: 0.5 })
    );
    mouthO.rotation.z = Math.PI / 2;
    mouthO.position.set(0, -0.34, 1.36);
    bodyGroup.add(mouthO);

    // Mulut senyum lebar (istirahat) - lebih besar & jelas
    const smileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.42, 0.02, 0),
      new THREE.Vector3(0, -0.36, 0),
      new THREE.Vector3(0.42, 0.02, 0)
    );
    const mouthSmile = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 24, 0.07, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x2b2320, roughness: 0.5 })
    );
    mouthSmile.position.set(0, -0.2, 1.34);
    bodyGroup.add(mouthSmile);

    // Mulut lebar (rayakan)
    const mouthOpen = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x7a1f12, roughness: 0.6 })
    );
    mouthOpen.scale.set(1, 0.75, 0.5);
    mouthOpen.position.set(0, -0.32, 1.32);
    bodyGroup.add(mouthOpen);

    const BASE_SCALE = 0.68;
    const REST_Y = -0.16;
    const clock = new THREE.Clock();
    let rafId;
    let prevCelebrate = false;
    let celebrateStart = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { isRunning: running, isFocus: focus, celebrate: cel } = stateRef.current;

      if (cel && !prevCelebrate) celebrateStart = t;
      prevCelebrate = cel;

      bodyGroup.rotation.y = Math.sin(t * 0.4) * 0.22;

      let bounce = 0;
      if (cel) {
        const ct = Math.min(t - celebrateStart, 1.1);
        bounce = Math.max(0, Math.sin((ct / 1.1) * Math.PI));
        bodyGroup.rotation.z = Math.sin(ct * 10) * 0.08 * bounce;
        bodyGroup.position.y = REST_Y + bounce * 0.5;
        const s = BASE_SCALE * (1 + bounce * 0.12);
        bodyGroup.scale.set(s, s, s);
      } else {
        bodyGroup.position.y = REST_Y;
        bodyGroup.rotation.z = 0;
        if (running) {
          const breathe = BASE_SCALE * (1 + Math.sin(t * 2.3) * 0.035);
          bodyGroup.scale.set(breathe, breathe, breathe);
        } else {
          bodyGroup.scale.set(BASE_SCALE, BASE_SCALE, BASE_SCALE);
        }
      }
      shadow.scale.setScalar(1 - bounce * 0.3);
      shadow.material.opacity = 0.14 - bounce * 0.06;

      if (cel) {
        leftEye.scale.set(1.25, 1.35, 1.1);
        rightEye.scale.set(1.25, 1.35, 1.1);
      } else if (focus) {
        const blinkCycle = t % 4.6;
        const blink = blinkCycle > 4.35 ? 0.12 : 1;
        leftEye.scale.set(1, blink, 1);
        rightEye.scale.set(1, blink, 1);
      } else {
        leftEye.scale.set(1, 0.45, 1);
        rightEye.scale.set(1, 0.45, 1);
      }

      eyebrowLeft.visible = focus && !cel;
      eyebrowRight.visible = focus && !cel;
      mouthO.visible = focus && !cel;
      mouthSmile.visible = !focus && !cel;
      mouthOpen.visible = cel;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      mount.removeChild(renderer.domElement);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} style={{ width: 220, height: 220 }} />;
});

/* ---------- Aplikasi Pomodoro ---------- */
export default function PomodoroTomato() {
  const [mode, setMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const intervalRef = useRef(null);

  const total = DURATIONS[mode];
  const progress = 1 - timeLeft / total;
  const accent = MODE_COLOR[mode];
  const isFocus = mode === 'focus';

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft !== 0 || !isRunning) return;
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setCelebrate(true);
    setTimeout(() => setCelebrate(false), 1300);

    if (mode === 'focus') {
      setSessionsDone((prev) => {
        const done = prev + 1;
        const next = done % 4 === 0 ? 'long' : 'short';
        setMode(next);
        setTimeLeft(DURATIONS[next]);
        return done;
      });
    } else {
      setMode('focus');
      setTimeLeft(DURATIONS.focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const toggleRun = () => setIsRunning((r) => !r);

  const reset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimeLeft(DURATIONS[mode]);
  };

  const skip = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    const next = mode === 'focus' ? 'short' : 'focus';
    setMode(next);
    setTimeLeft(DURATIONS[next]);
  };

  const selectMode = (newMode) => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(DURATIONS[newMode]);
  };

  const r = 90;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - progress);
  const dotsFilled = sessionsDone % 4;

  const pills = [
    { key: 'focus', label: 'Focus' },
    { key: 'short', label: 'Short Break' },
    { key: 'long', label: 'Long Break' },
  ];

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6"
      style={{ backgroundColor: '#EDF2E4', fontFamily: "'Fredoka', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=JetBrains+Mono:wght@600;700&display=swap');
      `}</style>

      <div
        className="w-full max-w-sm rounded-3xl px-8 py-10 flex flex-col items-center gap-6 shadow-xl"
        style={{ backgroundColor: CARD }}
      >
        <span className="text-sm font-semibold tracking-widest uppercase" style={{ color: INK, opacity: 0.5 }}>
          Pomodoro
        </span>

        {/* Pilihan mode */}
        <div className="flex gap-1 rounded-full p-1" style={{ backgroundColor: RING_TRACK }}>
          {pills.map((p) => (
            <button
              key={p.key}
              onClick={() => selectMode(p.key)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: mode === p.key ? MODE_COLOR[p.key] : 'transparent',
                color: mode === p.key ? '#FFFFFF' : INK,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Maskot + cincin progres */}
        <div className="relative flex items-center justify-center" style={{ width: 220, height: 220 }}>
          <svg viewBox="0 0 220 220" width="220" height="220" className="absolute inset-0 pointer-events-none">
            <circle cx="110" cy="122" r={r} fill="none" stroke={RING_TRACK} strokeWidth="7" />
            <circle
              cx="110"
              cy="122"
              r={r}
              fill="none"
              stroke={accent}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 110 122)"
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.4s ease' }}
            />
          </svg>
          <TomatoMascot3D isRunning={isRunning} isFocus={isFocus} celebrate={celebrate} />
        </div>

        {/* Timer */}
        <div className="flex flex-col items-center -mt-2 gap-1">
          <span
            className="text-6xl font-bold tabular-nums"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: INK }}
          >
            {formatTime(timeLeft)}
          </span>
          <span className="text-sm font-semibold tracking-wide uppercase" style={{ color: accent }}>
            {MODE_LABEL[mode]}
          </span>
        </div>

        {/* Kontrol */}
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="p-3 rounded-full transition-transform active:scale-95"
            style={{ backgroundColor: RING_TRACK, color: INK }}
            aria-label="Ulangi"
          >
            <RotateCcw size={20} />
          </button>
          <button
            onClick={toggleRun}
            className="p-5 rounded-full shadow-lg transition-transform active:scale-95"
            style={{ backgroundColor: accent, color: '#FFFFFF' }}
            aria-label={isRunning ? 'Jeda' : 'Mulai'}
          >
            {isRunning ? <Pause size={26} fill="#FFFFFF" /> : <Play size={26} fill="#FFFFFF" />}
          </button>
          <button
            onClick={skip}
            className="p-3 rounded-full transition-transform active:scale-95"
            style={{ backgroundColor: RING_TRACK, color: INK }}
            aria-label="Lewati"
          >
            <SkipForward size={20} />
          </button>
        </div>

        {/* Titik sesi */}
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="rounded-full transition-colors"
              style={{
                width: 10,
                height: 10,
                backgroundColor: i < dotsFilled ? MODE_COLOR.focus : RING_TRACK,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
