import { useState, useEffect } from 'react';

const SPOTLIGHT_RADIUS = 12;
const SPOTLIGHT_PADDING = 0;

export const SpotlightOverlay = ({ targetId, active, onBackgroundClick }) => {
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

  // 메인 오버레이 path (배경을 어둡게)
  const mainPath = `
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

  const handleBackgroundClick = (e) => {
    if (
      e.clientX >= x && 
      e.clientX <= x + w && 
      e.clientY >= y && 
      e.clientY <= y + h
    ) {
      return;
    }
    
    if (onBackgroundClick) {
      console.log('onBackgroundClick');
      // onBackgroundClick();
    }
  };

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
        pointerEvents: 'auto', // 전체 오버레이 클릭 가능하게 설정
      }}
      width={winW}
      height={winH}
      onClick={handleBackgroundClick}
    >
      <path d={mainPath} fill='rgba(0,0,0,0.5)' fillRule='evenodd' />
    </svg>
  );
};
