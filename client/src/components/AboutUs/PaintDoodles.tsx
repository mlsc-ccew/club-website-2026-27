import { type ReactNode, useEffect, useRef, useState } from 'react';

import fallbackShieldLogo from '../../assets/logo-mlsc.png';

interface DoodleProps {
  className?: string;
}

export type PaintToolId =
  | 'select'
  | 'freeSelect'
  | 'eraser'
  | 'fill'
  | 'eyedropper'
  | 'magnifier'
  | 'pencil'
  | 'brush'
  | 'airbrush'
  | 'text'
  | 'line'
  | 'curve'
  | 'rectangle'
  | 'roundedRect'
  | 'ellipse'
  | 'sparkle';

const doodleLogoModules = import.meta.glob('./mlsc-doodle-logo.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const customDoodleLogoSrc = doodleLogoModules['./mlsc-doodle-logo.png'];

/**
 * Shared SVG hand-drawn turbulence displacement filter (<filter id="mlsc-sketchy">).
 */
export function SketchySvgDefs() {
  return (
    <svg className="mlsc-about-svg-defs" width="0" height="0" aria-hidden="true">
      <defs>
        <filter id="mlsc-sketchy" x="-14%" y="-14%" width="128%" height="128%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.03"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Pixelated MS Paint Pencil cursor icon that glides along active SVG strokes.
 */
function AnimatedPencilCursor({ xPct, yPct }: { xPct: number; yPct: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mlsc-about-live-pencil"
      style={{ left: `${xPct}%`, top: `${yPct}%` }}
      aria-hidden="true"
    >
      <path
        d="M17.5 2.5l4 4-11.5 11.5-5.2 1.2 1.2-5.2z"
        fill="#fde047"
        stroke="#0f172a"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M15.2 4.8l4 4" stroke="#f87171" strokeWidth="3.2" />
      <path d="M4.8 19.2l2.8-.6-2.2-2.2z" fill="#0f172a" />
      <path d="M7.5 16.5l9.5-9.5" stroke="#eab308" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Sequential stroke-by-stroke live drawing controller using getPointAtLength() + rAF.
 * Draws [data-sketch-stroke="true"] paths with calm pacing and natural pauses between strokes,
 * fades in [data-sketch-fill="true"] marker fills afterward, and skips immediately when showAll=true.
 */
export function LiveSketchWrapper({
  active,
  showAll = false,
  replayKey,
  durationMs = 2400,
  delayMs = 0,
  showPencil = true,
  onComplete,
  className = '',
  children,
}: {
  active: boolean;
  showAll?: boolean;
  replayKey: number;
  durationMs?: number;
  delayMs?: number;
  showPencil?: boolean;
  onComplete?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const [pencilPos, setPencilPos] = useState<{ xPct: number; yPct: number } | null>(null);
  const [fillsVisible, setFillsVisible] = useState(showAll);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const svg = host.querySelector('svg');
    if (!svg) return;

    const strokes = Array.from(
      svg.querySelectorAll<SVGGeometryElement>('[data-sketch-stroke="true"]'),
    );
    const fills = Array.from(svg.querySelectorAll<SVGElement>('[data-sketch-fill="true"]'));

    if (showAll) {
      strokes.forEach((el) => {
        el.style.strokeDasharray = '';
        el.style.strokeDashoffset = '0';
      });
      fills.forEach((el) => {
        el.style.opacity = '1';
      });
      setPencilPos(null);
      setFillsVisible(true);
      return;
    }

    setFillsVisible(false);
    setPencilPos(null);

    const lengths = strokes.map((el) => {
      let len = 140;
      try {
        len = Math.max(1, el.getTotalLength());
      } catch {
        len = 140;
      }
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      return len;
    });

    fills.forEach((el) => {
      el.style.opacity = '0';
    });

    if (!active || strokes.length === 0) {
      if (active && strokes.length === 0) {
        setFillsVisible(true);
        fills.forEach((el) => {
          el.style.opacity = '';
        });
        onCompleteRef.current?.();
      }
      return;
    }

    const vb = svg.viewBox.baseVal;
    const vbW = vb && vb.width > 0 ? vb.width : 100;
    const vbH = vb && vb.height > 0 ? vb.height : 100;
    const totalLen = lengths.reduce((sum, l) => sum + l, 0);

    // Add natural ~110ms mouse-lift pauses between distinct strokes
    const pausePerStroke = strokes.length > 1 ? 110 : 0;
    const totalPauseMs = pausePerStroke * (strokes.length - 1);
    const drawTimeMs = Math.max(400, durationMs - totalPauseMs);

    const segments = lengths.map((len, idx) => {
      const segDuration = (len / totalLen) * drawTimeMs;
      return { len, segDuration, pauseAfter: idx < strokes.length - 1 ? pausePerStroke : 0 };
    });

    let rafId = 0;
    let delayTimer: number | undefined;
    let cancelled = false;

    const startDrawing = () => {
      if (cancelled) return;
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        let cursorTime = elapsed;
        let activePoint: { x: number; y: number } | null = null;
        let allDone = true;

        for (let i = 0; i < strokes.length; i++) {
          const { len, segDuration, pauseAfter } = segments[i];
          const pathEl = strokes[i];

          if (cursorTime >= segDuration + pauseAfter) {
            pathEl.style.strokeDashoffset = '0';
            cursorTime -= segDuration + pauseAfter;
          } else if (cursorTime >= segDuration) {
            // Brief natural pause at the end of a stroke
            pathEl.style.strokeDashoffset = '0';
            allDone = false;
            if (showPencil) {
              try {
                const pt = pathEl.getPointAtLength(len);
                activePoint = { x: pt.x, y: pt.y };
              } catch {
                activePoint = null;
              }
            }
            cursorTime = 0;
            for (let j = i + 1; j < strokes.length; j++) {
              strokes[j].style.strokeDashoffset = `${lengths[j]}`;
            }
            break;
          } else {
            const p = Math.max(0, Math.min(1, cursorTime / Math.max(1, segDuration)));
            pathEl.style.strokeDashoffset = `${len * (1 - p)}`;
            allDone = false;
            if (showPencil) {
              try {
                const pt = pathEl.getPointAtLength(len * p);
                activePoint = { x: pt.x, y: pt.y };
              } catch {
                activePoint = null;
              }
            }
            for (let j = i + 1; j < strokes.length; j++) {
              strokes[j].style.strokeDashoffset = `${lengths[j]}`;
            }
            break;
          }
        }

        if (showPencil && activePoint && !allDone) {
          setPencilPos({
            xPct: (activePoint.x / vbW) * 100,
            yPct: (activePoint.y / vbH) * 100,
          });
        }

        if (!allDone) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          strokes.forEach((el) => {
            el.style.strokeDashoffset = '0';
          });
          setPencilPos(null);
          setFillsVisible(true);
          fills.forEach((el) => {
            el.style.opacity = '';
          });
          onCompleteRef.current?.();
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (delayMs > 0) {
      delayTimer = window.setTimeout(startDrawing, delayMs);
    } else {
      startDrawing();
    }

    return () => {
      cancelled = true;
      if (delayTimer !== undefined) window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, showAll, replayKey, durationMs, delayMs, showPencil]);

  return (
    <div
      ref={hostRef}
      className={`mlsc-about-sketch-host${fillsVisible ? ' mlsc-about-fills-ready' : ''} ${className}`}
    >
      {children}
      {pencilPos && <AnimatedPencilCursor xPct={pencilPos.xPct} yPct={pencilPos.yPct} />}
    </div>
  );
}

/**
 * Header Microsoft CCEW Shield Logo with diagonal clip-path sketch reveal & pencil cursor.
 * Uses `mlsc-doodle-logo.png` (with mix-blend-mode: multiply) when present, or falls back cleanly.
 */
export function HeaderDoodleLogo({
  orgLabel,
  clubBadge,
  showAll,
  replayKey,
  onComplete,
}: {
  orgLabel: string;
  clubBadge: string;
  showAll: boolean;
  replayKey: number;
  onComplete?: () => void;
}) {
  const [revealPct, setRevealPct] = useState(showAll ? 100 : 0);
  const [pencilPos, setPencilPos] = useState<{ xPct: number; yPct: number } | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (showAll) {
      setRevealPct(100);
      setPencilPos(null);
      return;
    }

    setRevealPct(0);
    setPencilPos({ xPct: 20, yPct: 12 });

    const duration = 2200;
    const start = performance.now();
    let rafId = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const p = Math.min(1, (now - start) / duration);
      // Smooth ease-out reveal
      const eased = 1 - Math.pow(1 - p, 2);
      setRevealPct(eased * 100);

      if (p < 1) {
        const zig = Math.sin(p * Math.PI * 7) * 26;
        setPencilPos({
          xPct: Math.min(86, Math.max(14, 50 + zig)),
          yPct: Math.min(92, Math.max(10, eased * 88)),
        });
        rafId = window.requestAnimationFrame(tick);
      } else {
        setRevealPct(100);
        setPencilPos(null);
        onCompleteRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [showAll, replayKey]);

  const clipStyle =
    revealPct >= 100
      ? undefined
      : {
          clipPath: `polygon(0% 0%, 100% 0%, 100% ${Math.min(100, revealPct + 14)}%, 0% ${revealPct}%)`,
        };

  const logoSrc = customDoodleLogoSrc || fallbackShieldLogo;

  return (
    <div className="mlsc-about-logo-reveal-host">
      <div className="mlsc-about-logo-clip" style={clipStyle}>
        <img
          src={logoSrc}
          alt={`${orgLabel} ${clubBadge} hand-drawn shield`}
          className="mlsc-about-doodle-logo-img"
          draggable={false}
        />
      </div>
      {pencilPos && <AnimatedPencilCursor xPct={pencilPos.xPct} yPct={pencilPos.yPct} />}
    </div>
  );
}

/**
 * Classic 18x18 MS Paint palette-and-brush icon for titlebar and About dialog.
 */
export function PaintAppIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" shapeRendering="crispEdges">
      <path
        d="M12 3C6.5 3 2.5 6.8 2.5 11.5c0 3.2 2.4 5.5 5 5.5 1.3 0 2.1.7 2.1 1.7 0 1.4 1.1 2.3 2.7 2.3 5 0 9.2-3.7 9.2-8.8C21.5 6.8 17.3 3 12 3z"
        fill="#f8fafc"
        stroke="#0f172a"
        strokeWidth="1.6"
      />
      <circle cx="7.5" cy="9.5" r="1.6" fill="#ef4444" />
      <circle cx="11.2" cy="7.2" r="1.6" fill="#facc15" />
      <circle cx="15.5" cy="8.5" r="1.6" fill="#22c55e" />
      <circle cx="16.5" cy="12.5" r="1.6" fill="#2563eb" />
      <path
        d="M18.5 3.5l2 2-7.5 7.5-2.3.5.5-2.3z"
        fill="#f97316"
        stroke="#0f172a"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Fallback hand-drawn sketchy Microsoft CCEW shield logo (used if mlsc-doodle-logo.png is absent).
 */
export function ShieldLogoDoodle({
  orgLabel,
  clubBadge,
  className,
}: {
  orgLabel: string;
  clubBadge: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 192 198"
      className={className}
      role="img"
      aria-label={`${orgLabel} ${clubBadge} hand-drawn shield`}
    >
      <g filter="url(#mlsc-sketchy)">
        <path
          d="M34 25 Q94 14 156 24 C159 76 151 126 95 174 C39 127 31 76 34 25 Z"
          fill="#2563eb"
        />
        <path
          d="M44 33 Q95 24 147 32 C148 75 142 117 95 161 C49 117 42 75 44 33 Z"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="3"
          opacity="0.75"
        />
        <path
          d="M33 24 Q94 14 157 24 Q161 77 153 114 Q138 145 95 175 Q52 146 37 113 Q29 77 33 24 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 80 Q31 76 41 75 L40 104 Q30 103 19 99 L27 90 Z"
          fill="#1e40af"
          stroke="#0f172a"
          strokeWidth="2.4"
        />
        <path
          d="M170 79 Q160 76 150 75 L151 104 Q161 103 172 99 L164 90 Z"
          fill="#1e40af"
          stroke="#0f172a"
          strokeWidth="2.4"
        />
        <path
          d="M27 77 Q95 68 164 77 L158 106 Q95 98 32 106 Z"
          fill="#1d4ed8"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text
          x="95"
          y="62"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="'IBM Plex Mono', 'Courier New', monospace"
          fontWeight="700"
          fontSize="18"
          letterSpacing="-0.5"
        >
          {orgLabel}
        </text>
        <text
          x="95"
          y="98"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="'Silkscreen', 'Courier New', monospace"
          fontWeight="700"
          fontSize="19"
          letterSpacing="0.8"
        >
          {clubBadge}
        </text>
        <circle cx="95" cy="121" r="4.2" fill="#ffffff" />
        <path
          d="M83 128 L107 147 M107 128 L83 147"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Hand-drawn slanted black divider slash between shield and ABOUT MLSC.
 */
export function SlashDividerDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 42 152" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <path
          data-sketch-stroke="true"
          d="M34 11 Q23 55 18 82 Q13 111 7 140"
          fill="none"
          stroke="#0f172a"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Wobbly hand-drawn royal-blue MS Paint brush underline beneath ABOUT MLSC.
 */
export function BlueUnderlineDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 246 26" className={className} aria-hidden="true" preserveAspectRatio="none">
      <g filter="url(#mlsc-sketchy)">
        <path
          data-sketch-stroke="true"
          d="M5 15 Q68 6 135 13 Q192 17 239 9"
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M38 20 Q118 14 214 17"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Hand-drawn yellow/blue doodle burst rays used beside headings and illustrations.
 */
export function SparklesDoodle({
  className,
  variant = 'yellow',
}: {
  className?: string;
  variant?: 'yellow' | 'blue' | 'mixed';
}) {
  const c1 = variant === 'blue' ? '#2563eb' : '#facc15';
  const c2 = variant === 'yellow' ? '#facc15' : '#2563eb';
  return (
    <svg viewBox="0 0 48 44" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <path
          data-sketch-stroke="true"
          d="M8 21 Q15 15 22 9"
          fill="none"
          stroke={c1}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M15 29 Q24 25 34 21"
          fill="none"
          stroke={c1}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M22 38 Q29 36 36 34"
          fill="none"
          stroke={c2}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Uneven hand-painted MS Paint light-blue brush highlight with ragged/tapered brush ends.
 */
export function BrushHighlightDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 290 52" className={className} aria-hidden="true" preserveAspectRatio="none">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path
            d="M14 17 Q82 9 162 12 Q226 14 274 11 L268 20 L281 24 L270 33 L277 40 Q204 43 134 39 Q65 42 11 38 L18 30 L7 25 L17 20 Z"
            fill="#bfdbfe"
          />
          <path
            d="M26 22 Q115 16 254 21 Q185 32 32 31 Z"
            fill="#93c5fd"
            opacity="0.55"
          />
        </g>
        <path
          data-sketch-stroke="true"
          d="M16 26 Q105 18 269 24"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    </svg>
  );
}

/**
 * Subtle hand-drawn wavy royal-blue MS Paint brush divider between sections (zero dead vertical space).
 */
export function WaveDividerDoodle({
  className,
  variant = 'wave-right',
}: {
  className?: string;
  variant?: 'wave-right' | 'wave-left';
}) {
  return (
    <svg
      viewBox="0 0 600 26"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <g
        filter="url(#mlsc-sketchy)"
        transform={variant === 'wave-left' ? 'scale(-1, 1) translate(-600, 0)' : undefined}
      >
        <path
          data-sketch-stroke="true"
          d="M16 18 C130 22, 265 11, 410 15 C495 17, 550 11, 586 7"
          fill="none"
          stroke="#2563eb"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M310 19 C405 21, 505 16, 572 11"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Hand-drawn sketchy MS Paint rocket doodle with flame puff and sparkles for Our Mission.
 */
export function RocketMissionDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 200 172" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        {/* Marker fills */}
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          {/* Rocket body */}
          <path
            d="M148 26 C122 28, 90 48, 66 78 L88 112 C118 89, 142 58, 148 26 Z"
            fill="#f1f5f9"
          />
          {/* Blue nose cone */}
          <path d="M148 26 C135 28, 121 35, 110 45 L133 68 C142 54, 147 39, 148 26 Z" fill="#2563eb" />
          {/* Left & bottom fins */}
          <path d="M68 78 L42 74 L58 98 Z" fill="#3b82f6" />
          <path d="M88 112 L106 132 L114 104 Z" fill="#3b82f6" />
          {/* Porthole window */}
          <path
            d="M103 58 C110 58 115 63 115 70 C115 76 110 81 103 81 C97 81 92 76 92 70 C92 63 97 58 103 58 Z"
            fill="#93c5fd"
          />
          {/* Exhaust flame */}
          <path
            d="M68 95 C52 104, 38 120, 32 138 C49 133, 66 121, 79 107 Z"
            fill="#facc15"
          />
          <path
            d="M69 99 C58 107, 49 117, 46 127 C57 123, 67 115, 75 106 Z"
            fill="#fb923c"
          />
        </g>

        {/* Sketchy rocket fuselage outline */}
        <path
          data-sketch-stroke="true"
          d="M148 26 C122 28, 90 48, 66 78 Q77 95 88 112 C118 89, 142 58, 148 26 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Nose cone seam + porthole */}
        <path
          data-sketch-stroke="true"
          d="M110 45 Q122 57 133 68"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M103 58 C110 58 115 63 115 70 C115 76 110 81 103 81 C97 81 92 76 92 70 C92 63 97 58 103 58 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        {/* Fins */}
        <path
          data-sketch-stroke="true"
          d="M68 78 L42 74 L58 98 M88 112 L106 132 L114 104"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Flame outline */}
        <path
          data-sketch-stroke="true"
          d="M68 95 C52 104, 38 120, 32 138 C49 133, 66 121, 79 107"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Yellow & blue sparkles */}
        <path
          data-sketch-stroke="true"
          d="M161 48 L175 43 M163 62 L176 66 M84 36 L78 22 M30 108 L17 104"
          fill="none"
          stroke="#facc15"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Genuinely sketchy hand-drawn </> laptop doodle with rough blue marker screen & sparkles.
 */
export function LaptopCodeDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 218 164" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path d="M43 31 Q103 34 163 42 L152 107 Q94 102 36 94 Z" fill="#e2e8f0" />
          <path d="M51 39 Q104 42 154 49 L146 98 Q95 94 45 88 Z" fill="#2563eb" />
          <path d="M35 95 Q95 103 153 108 L175 129 Q94 123 17 114 Z" fill="#f1f5f9" />
          <path d="M17 115 L175 130 L174 137 L18 122 Z" fill="#cbd5e1" />
        </g>

        <path
          data-sketch-stroke="true"
          d="M42 30 Q105 33 164 41 Q160 74 153 108 Q94 103 35 95 Q38 62 42 30 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M50 38 Q103 42 155 48 Q151 74 146 99 Q95 95 44 89 Q46 63 50 38 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M83 59 Q75 63 69 68 Q75 73 81 78"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M104 57 Q98 70 93 82"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M116 62 Q123 67 129 73 Q121 78 114 82"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M34 96 Q94 103 154 109 L175 130 Q95 123 17 115 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M42 104 Q94 109 145 114 M36 110 Q92 116 149 121 M79 119 L105 122"
          fill="none"
          stroke="#475569"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M152 21 L160 8 M170 30 L184 22 M176 44 L188 46"
          fill="none"
          stroke="#facc15"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M22 68 L10 62 M24 83 L11 87"
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Hand-drawn irregular concentric bullseye target + arrow with yellow fletching.
 */
export function TargetArrowDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 192 172" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <ellipse cx="86" cy="147" rx="44" ry="7" fill="#cbd5e1" opacity="0.7" />
          <path
            d="M84 41 C113 40 135 61 134 91 C134 119 112 141 83 140 C55 140 34 118 35 90 C35 61 56 41 84 41 Z"
            fill="#3b82f6"
          />
          <path
            d="M84 56 C104 55 119 70 119 90 C119 110 104 125 84 124 C64 124 50 110 50 90 C50 71 65 56 84 56 Z"
            fill="#ffffff"
          />
          <path
            d="M84 70 C96 70 104 79 104 90 C104 102 96 110 84 110 C73 110 64 101 64 90 C64 79 73 70 84 70 Z"
            fill="#2563eb"
          />
          <path
            d="M84 82 C89 82 92 85 92 90 C92 95 89 98 84 98 C79 98 76 95 76 90 C76 85 79 82 84 82 Z"
            fill="#ffffff"
          />
          <path
            d="M126 47 L128 28 L142 25 L137 37 Z M130 45 L148 45 L151 32 L138 36 Z"
            fill="#facc15"
          />
        </g>

        <path
          data-sketch-stroke="true"
          d="M84 41 C113 40 136 62 134 91 C133 119 111 141 83 140 C55 139 34 118 35 90 C36 61 56 41 84 41 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M84 56 C104 55 119 70 119 90 C119 110 104 125 84 124 C64 124 50 109 50 90 C50 71 65 56 84 56 Z"
          fill="none"
          stroke="#1e3a8a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M84 70 C96 70 104 79 104 90 C104 102 96 110 84 110 C73 110 64 101 64 90 C64 79 73 70 84 70 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
        />
        <path
          data-sketch-stroke="true"
          d="M84 90 Q112 62 140 34"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M126 47 L128 28 L142 25 L137 37 M130 45 L148 45 L151 32 L138 36"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M151 67 L164 62 M155 79 L167 81 M24 58 L13 52"
          fill="none"
          stroke="#facc15"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * What We Do: 4 genuinely hand-drawn sketchy MS Paint doodles.
 */
export function MiniLaptopDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 102 76" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path d="M22 13 Q51 11 78 13 L77 47 Q50 48 22 47 Z" fill="#e2e8f0" />
          <path d="M27 18 Q51 16 73 18 L72 42 Q50 43 27 42 Z" fill="#93c5fd" />
          <path d="M21 48 Q51 47 79 48 L88 61 Q50 63 12 61 Z" fill="#cbd5e1" />
        </g>
        <path
          data-sketch-stroke="true"
          d="M22 13 Q51 11 78 13 Q79 30 77 47 Q50 48 22 47 Q21 30 22 13 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M27 18 Q51 16 73 18 L72 42 Q50 43 27 42 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="1.9"
        />
        <path
          data-sketch-stroke="true"
          d="M40 24 L33 29 L40 35 M52 24 L47 36 M59 24 L66 29 L59 35"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M21 48 Q51 47 79 48 L88 61 Q50 63 12 61 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path d="M28 54 Q50 53 72 54" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function MiniTrophyDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 102 76" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path
            d="M32 16 Q51 15 69 16 C69 37 59 45 51 45 C42 45 32 37 32 16 Z"
            fill="#facc15"
          />
          <path d="M39 54 L63 54 L66 63 Q51 64 36 63 Z" fill="#eab308" />
        </g>
        <path
          data-sketch-stroke="true"
          d="M33 20 Q20 19 21 28 Q21 36 34 35 M68 20 Q81 19 80 28 Q80 36 67 35"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M32 16 Q51 15 69 16 C69 37 59 45 51 45 C42 45 32 37 32 16 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M51 45 L50 54 M39 54 Q51 53 63 54 L66 63 Q51 64 36 63 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M17 18 L11 13 M84 18 L90 13 M51 9 L51 3"
          fill="none"
          stroke="#facc15"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function MiniCodeWindowDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 102 76" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path d="M19 15 Q51 13 83 15 L82 60 Q51 61 19 60 Z" fill="#ffffff" />
          <path d="M20 15 Q51 14 82 15 L82 27 L20 27 Z" fill="#3b82f6" />
          <circle cx="27" cy="21" r="2" fill="#ffffff" />
          <circle cx="33" cy="21" r="2" fill="#ffffff" />
          <circle cx="39" cy="21" r="2" fill="#ffffff" />
        </g>
        <path
          data-sketch-stroke="true"
          d="M19 15 Q51 13 83 15 Q84 37 82 60 Q51 61 19 60 Q18 37 19 15 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path
          data-sketch-stroke="true"
          d="M19 27 Q51 26 83 27"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
        />
        <path
          data-sketch-stroke="true"
          d="M40 37 L32 43 L40 49 M54 36 L47 50 M61 37 L69 43 L61 49"
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function MiniNetworkingDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 102 76" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path
            d="M28 19 C33 19 36 22 36 27 C36 31 33 34 28 34 C24 34 21 31 21 27 C21 22 24 19 28 19 Z"
            fill="#e2e8f0"
          />
          <path d="M15 56 C16 42 41 42 42 56 Z" fill="#bfdbfe" />
          <path
            d="M74 19 C78 19 81 22 81 27 C81 31 78 34 74 34 C69 34 66 31 66 27 C66 22 69 19 74 19 Z"
            fill="#e2e8f0"
          />
          <path d="M60 56 C61 42 86 42 87 56 Z" fill="#bfdbfe" />
          <path
            d="M51 14 C57 14 60 18 60 23 C60 29 56 32 51 32 C45 32 42 28 42 23 C42 18 46 14 51 14 Z"
            fill="#ffffff"
          />
          <path d="M33 60 C34 40 68 40 69 60 Z" fill="#93c5fd" />
        </g>

        <path
          data-sketch-stroke="true"
          d="M28 19 C33 19 36 22 36 27 C36 31 33 34 28 34 C24 34 21 31 21 27 C21 22 24 19 28 19 Z M15 56 C16 42 41 42 42 56"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M74 19 C78 19 81 22 81 27 C81 31 78 34 74 34 C69 34 66 31 66 27 C66 22 69 19 74 19 Z M60 56 C61 42 86 42 87 56"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          data-sketch-stroke="true"
          d="M51 14 C57 14 60 18 60 23 C60 29 56 32 51 32 C45 32 42 28 42 23 C42 18 46 14 51 14 Z M33 60 C34 40 68 40 69 60 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function VerticalDividerDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 14 72" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <path
          data-sketch-stroke="true"
          d="M7 5 Q5 24 8 43 Q6 56 7 67"
          fill="none"
          stroke="#475569"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Rough, uneven hand-drawn highlighter marker strokes for Our Values.
 */
export function ValuePillDoodle({
  color,
  className,
}: {
  color: 'coral' | 'yellow' | 'mint';
  className?: string;
}) {
  const fill =
    color === 'coral' ? '#fca5a5' : color === 'yellow' ? '#fde047' : '#86efac';
  const accent =
    color === 'coral' ? '#f87171' : color === 'yellow' ? '#facc15' : '#4ade80';

  return (
    <svg viewBox="0 0 200 50" className={className} aria-hidden="true" preserveAspectRatio="none">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill">
          <path
            d="M12 16 Q62 9 124 13 Q168 10 188 15 L182 24 L193 29 L181 37 L189 42 Q128 45 72 40 Q32 43 9 39 L15 31 L6 26 L16 21 Z"
            fill={fill}
          />
          <path
            d="M22 21 Q95 16 175 23 Q125 34 26 32 Z"
            fill={accent}
            opacity="0.52"
          />
        </g>
        <path
          data-sketch-stroke="true"
          d="M16 26 Q94 19 182 25"
          fill="none"
          stroke={fill}
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
    </svg>
  );
}

export function SketchStarDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <path
          data-sketch-stroke="true"
          d="M12 3 L14.6 8.6 L20.7 9.4 L16.2 13.6 L17.4 19.7 L12 16.7 L6.6 19.7 L7.8 13.6 L3.3 9.4 L9.4 8.6 Z"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/**
 * Tiny sketchy pencil & blue squiggle accent in the bottom-right corner of the canvas.
 */
export function CornerPencilDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 128 58" className={className} aria-hidden="true">
      <g filter="url(#mlsc-sketchy)">
        <g data-sketch-fill="true" className="mlsc-about-marker-fill" transform="translate(84, 9)">
          <path d="M24 2 L32 10 L11 31 L2 32 L4 23 Z" fill="#fde047" />
          <path d="M21 5 L29 13" stroke="#f87171" strokeWidth="4.2" />
          <path d="M2 32 L6 31 L4 27 Z" fill="#0f172a" />
        </g>
        <path
          data-sketch-stroke="true"
          d="M8 44 Q24 33 39 42 Q52 49 64 38 Q75 33 84 36"
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <g transform="translate(84, 9)">
          <path
            data-sketch-stroke="true"
            d="M24 2 L32 10 L11 31 L2 32 L4 23 Z"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Classic 16x16 retro SVG icons for the MS Paint left tool palette.
 */
export function PaintToolIcon({ tool }: { tool: PaintToolId }) {
  switch (tool) {
    case 'freeSelect':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path
            d="M8 2l1.6 3.5 3.8.5-2.8 2.6.7 3.8L8 10.5l-3.3 1.9.7-3.8L2.6 6l3.8-.5z"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.2"
            strokeDasharray="2 1.2"
          />
        </svg>
      );
    case 'select':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <rect
            x="2.5"
            y="3"
            width="11"
            height="10"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.3"
            strokeDasharray="2.2 1.5"
          />
        </svg>
      );
    case 'eraser':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M3 10l5.5-5.5 4.5 4.5-4 4H5z" fill="#fda4af" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M5.5 7.5l4.5 4.5" stroke="#0f172a" strokeWidth="1.1" />
        </svg>
      );
    case 'fill':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M4 7l4.5-4.5 4.5 4.5L8.5 11.5z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M13 8.5c1 1.2 1.5 2.2 1.5 3a1.5 1.5 0 01-3 0c0-.8.5-1.8 1.5-3z" fill="#2563eb" />
        </svg>
      );
    case 'eyedropper':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M11 2l3 3-2 2-3-3z" fill="#334155" stroke="#0f172a" strokeWidth="1.1" />
          <path d="M9.5 4.5l2 2L5 13H3v-2z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.1" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.3" />
          <path d="M9.5 9.5L13.5 13.5" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pencil':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M11 2l3 3-7.5 7.5-3.5.5.5-3.5z" fill="#fde047" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M10 3l3 3" stroke="#f87171" strokeWidth="1.8" />
        </svg>
      );
    case 'brush':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M12.5 2.5l1 1-5.5 6.5-1.5-1.5z" fill="#a16207" stroke="#0f172a" strokeWidth="1.1" />
          <path d="M6.5 8.5c-1.8 0-2.8 1.3-2.5 2.8-.8.3-1.4 1-1.5 1.7 1.8.3 3.5-.3 4.3-1.6.4-.8.5-2-.3-2.9z" fill="#2563eb" stroke="#0f172a" strokeWidth="1.1" />
        </svg>
      );
    case 'airbrush':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <rect x="7" y="6" width="5.5" height="7.5" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="8" y="4" width="3.5" height="2" fill="#0f172a" />
          <circle cx="4.5" cy="4" r="0.8" fill="#0f172a" />
          <circle cx="3" cy="6" r="0.8" fill="#0f172a" />
          <circle cx="5.5" cy="6.5" r="0.8" fill="#0f172a" />
          <circle cx="3" cy="3" r="0.8" fill="#0f172a" />
        </svg>
      );
    case 'text':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <text
            x="8"
            y="12.5"
            textAnchor="middle"
            fill="#0f172a"
            fontFamily="Georgia, serif"
            fontWeight="700"
            fontSize="12"
          >
            A
          </text>
        </svg>
      );
    case 'line':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path d="M3 13L13 3" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'curve':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path
            d="M2.5 11.5C5 3 11 13 13.5 4.5"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rectangle':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <rect x="2.5" y="4" width="11" height="8" fill="none" stroke="#0f172a" strokeWidth="1.4" />
        </svg>
      );
    case 'roundedRect':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <rect
            x="2.5"
            y="4"
            width="11"
            height="8"
            rx="2.8"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'ellipse':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <ellipse cx="8" cy="8" rx="5.5" ry="4" fill="none" stroke="#0f172a" strokeWidth="1.4" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 16 16" className="mlsc-about-tool-svg" aria-hidden="true">
          <path
            d="M8 1.5L9.5 6 14 7.5 9.5 9 8 13.5 6.5 9 2 7.5 6.5 6z"
            fill="#facc15"
            stroke="#0f172a"
            strokeWidth="1.1"
          />
        </svg>
      );
  }
}
