import { useState, useEffect } from 'react';

const SPOTLIGHT_RADIUS = 12;
const SPOTLIGHT_PADDING = 0;

export const SpotlightOverlay = ({ targetId, active }) => {
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (!active) return;

    const updateRect = () => {
      const el = document.getElementById(targetId);
      if (el) setRect(el.getBoundingClientRect());
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [targetId, active]);

  if (!active || !rect) return null;

  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const { left, top, width, height } = rect;
  const r = Math.min(SPOTLIGHT_RADIUS, width / 2, height / 2);
  const x = left - SPOTLIGHT_PADDING;
  const y = top - SPOTLIGHT_PADDING;
  const w = width + SPOTLIGHT_PADDING * 2;
  const h = height + SPOTLIGHT_PADDING * 2;

  const path = `
    M0,0 H${winW} V${winH} H0 Z
    M${x + r},${y}
      h${w - 2 * r}
      a${r},${r} 0 0 1 ${r},${r}
      v${h - 2 * r}
      a${r},${r} 0 0 1 -${r},${r}
      h-${w - 2 * r}
      a${r},${r} 0 0 1 -${r},-${r}
      v-${h - 2 * r}
      a${r},${r} 0 0 1 ${r},-${r}
      z
  `;

  return (
    <svg
      aria-label='spotlight-dimmed-overlay'
      role='presentation'
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 20000,
        pointerEvents: 'none', // 오버레이 자체는 클릭 막음
      }}
      width={winW}
      height={winH}
    >
      <path d={path} fill='rgba(0,0,0,0.5)' fillRule='evenodd' />
    </svg>
  );
};
