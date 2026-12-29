import React from 'react';

interface BulletTrackProps {
  hp: number;
  maxHp: number;
  size?: 'sm' | 'md';
}

export const BulletTrack: React.FC<BulletTrackProps> = ({ hp, maxHp, size = 'md' }) => {
  const bullets = Array.from({ length: maxHp }, (_, i) => i < hp);

  return (
    <div
      className={`bullet-track bullet-track--${size}`}
      title={`${hp} de ${maxHp} vidas`}
      aria-label={`${hp} de ${maxHp} vidas`}
    >
      {bullets.map((active, idx) => (
        <svg
          key={idx}
          className={`bullet-icon ${active ? 'bullet-icon--active' : 'bullet-icon--spent'}`}
          viewBox="0 0 18 32"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`copperTip-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8c441e" />
              <stop offset="38%" stopColor="#e89864" />
              <stop offset="72%" stopColor="#b85b28" />
              <stop offset="100%" stopColor="#5e290f" />
            </linearGradient>
            <linearGradient id={`brassCase-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7d5918" />
              <stop offset="35%" stopColor="#ffe58f" />
              <stop offset="70%" stopColor="#c79532" />
              <stop offset="100%" stopColor="#593d0d" />
            </linearGradient>
          </defs>
          {/* Ogiva de cobre */}
          <path
            d="M4.5 11 C4.5 4.2, 9 1, 9 1 C9 1, 13.5 4.2, 13.5 11 Z"
            fill={active ? `url(#copperTip-${idx})` : 'rgba(255,255,255,0.05)'}
            stroke={active ? '#2b1306' : 'rgba(210,185,145,0.35)'}
            strokeWidth="1"
          />
          {/* Estojo de latão cilíndrico */}
          <rect
            x="4"
            y="11"
            width="10"
            height="16"
            rx="1"
            fill={active ? `url(#brassCase-${idx})` : 'rgba(255,255,255,0.04)'}
            stroke={active ? '#2b1b06' : 'rgba(210,185,145,0.35)'}
            strokeWidth="1"
          />
          {/* Aro da base (rim) */}
          <rect
            x="3"
            y="27"
            width="12"
            height="3.2"
            rx="1"
            fill={active ? `url(#brassCase-${idx})` : 'rgba(255,255,255,0.06)'}
            stroke={active ? '#2b1b06' : 'rgba(210,185,145,0.35)'}
            strokeWidth="0.9"
          />
        </svg>
      ))}
    </div>
  );
};
