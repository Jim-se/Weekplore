import React from 'react';

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${-((i * 7) % 18)}s`,
  duration: `${14 + ((i * 5) % 12)}s`,
  size: `${18 + ((i * 3) % 13)}px`,
  opacity: 0.28 + ((i * 13) % 40) / 100,
}));

const Snowfall: React.FC = () => (
  <>
    <style>{`
      @keyframes desktop-snowfall {
        0% { transform: translate3d(0, -8vh, 0) rotate(0deg); }
        100% { transform: translate3d(28px, 108vh, 0) rotate(220deg); }
      }
      .desktop-snowflake {
        position: fixed;
        top: -8vh;
        z-index: 30;
        color: #b7c8d8;
        pointer-events: none;
        animation: desktop-snowfall linear infinite;
        text-shadow: 0 1px 5px rgba(255,255,255,.8);
      }
      @media (max-width: 1023px), (prefers-reduced-motion: reduce) {
        .desktop-snowfall-layer { display: none !important; }
      }
    `}</style>
    <div className="desktop-snowfall-layer pointer-events-none fixed inset-0 z-30 hidden lg:block" aria-hidden="true">
      {SNOWFLAKES.map((flake, i) => (
        <span key={i} className="desktop-snowflake" style={{ left: flake.left, animationDelay: flake.delay, animationDuration: flake.duration, fontSize: flake.size, opacity: flake.opacity }}>❄</span>
      ))}
    </div>
  </>
);

export default Snowfall;
