import React from 'react';

/**
 * Cartucho metálico realista de latão e cobre (.45 Colt) — substitui qualquer emoji.
 */
export const BrassCartridgeSvg: React.FC<{ className?: string }> = ({ className = 'token-svg-sm' }) => (
  <svg viewBox="0 0 20 44" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="tokCopper" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#6e3214" />
        <stop offset="36%" stopColor="#eb9b67" />
        <stop offset="70%" stopColor="#ad5222" />
        <stop offset="100%" stopColor="#451c08" />
      </linearGradient>
      <linearGradient id="tokBrass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#755214" />
        <stop offset="34%" stopColor="#fff0a6" />
        <stop offset="68%" stopColor="#c99530" />
        <stop offset="100%" stopColor="#4d3309" />
      </linearGradient>
    </defs>
    <path
      d="M5 15 C5 5.5, 10 1.5, 10 1.5 C10 1.5, 15 5.5, 15 15 Z"
      fill="url(#tokCopper)"
      stroke="#240f04"
      strokeWidth="1.1"
    />
    <rect
      x="4.2"
      y="15"
      width="11.6"
      height="23"
      rx="1"
      fill="url(#tokBrass)"
      stroke="#261804"
      strokeWidth="1.1"
    />
    <line x1="4.5" y1="19" x2="15.5" y2="19" stroke="#6e4b10" strokeWidth="0.9" />
    <rect
      x="3"
      y="38"
      width="14"
      height="4"
      rx="1.2"
      fill="url(#tokBrass)"
      stroke="#261804"
      strokeWidth="1.1"
    />
  </svg>
);

/**
 * Flecha indígena realista com ponta de sílex, haste de madeira e penas verdes/creme.
 */
export const IndianArrowSvg: React.FC<{ className?: string }> = ({ className = 'token-svg-arrow' }) => (
  <svg viewBox="0 0 68 20" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="arrowWood" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#d4a36a" />
        <stop offset="55%" stopColor="#8f5b29" />
        <stop offset="100%" stopColor="#4a2b0f" />
      </linearGradient>
    </defs>
    {/* Penas traseiras (fletching verde e creme como no manual) */}
    <path
      d="M4 10 L12 3 H23 L17 10 L23 17 H12 Z"
      fill="#2a8547"
      stroke="#143d20"
      strokeWidth="1.1"
    />
    <line x1="14" y1="4" x2="11" y2="9" stroke="#e8dec6" strokeWidth="1.1" />
    <line x1="18" y1="4" x2="15" y2="9" stroke="#e8dec6" strokeWidth="1.1" />
    <line x1="14" y1="16" x2="11" y2="11" stroke="#e8dec6" strokeWidth="1.1" />
    {/* Haste de madeira */}
    <rect x="10" y="8.4" width="43" height="3.2" rx="1" fill="url(#arrowWood)" stroke="#291506" strokeWidth="0.8" />
    {/* Amarração de couro na ponta */}
    <rect x="49" y="7.8" width="4" height="4.4" fill="#3d1e0c" />
    {/* Ponta de pedra lascada */}
    <polygon
      points="65,10 52,4 54.5,10 52,16"
      fill="#8c969e"
      stroke="#23282c"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <polyline points="54.5,10 64,10 53,6" fill="none" stroke="#cfd8df" strokeWidth="0.8" opacity="0.7" />
  </svg>
);

/**
 * Ficha redonda recortada em papelão envelhecido de 1 Bala ou 3 Balas (idêntica ao componente físico do manual).
 */
export const BulletChitSvg: React.FC<{ value: 1 | 3; size?: number }> = ({
  value,
  size = 30,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    className={`bullet-chit bullet-chit--v${value}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={`chitPaper-${value}`} cx="38%" cy="34%" r="68%">
        <stop offset="0%" stopColor="#f7ebd2" />
        <stop offset="68%" stopColor="#d8bc8c" />
        <stop offset="100%" stopColor="#9e7a47" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill={`url(#chitPaper-${value})`} stroke="#38220f" strokeWidth="2.2" />
    <circle cx="24" cy="24" r="18.5" fill="none" stroke="rgba(74, 44, 18, 0.45)" strokeWidth="1" strokeDasharray="3 2" />
    {value === 1 ? (
      <g transform="translate(15, 5) scale(0.88)">
        <path d="M5 14 C5 5, 10 1, 10 1 C10 1, 15 5, 15 14 Z" fill="#c96e38" stroke="#240f04" strokeWidth="1.3" />
        <rect x="4.2" y="14" width="11.6" height="22" rx="1" fill="#e6b84c" stroke="#261804" strokeWidth="1.3" />
        <rect x="3" y="36" width="14" height="3.8" rx="1" fill="#c99530" stroke="#261804" strokeWidth="1.2" />
      </g>
    ) : (
      <>
        <g transform="translate(6, 9) rotate(-16 10 20) scale(0.74)">
          <path d="M5 14 C5 5, 10 1, 10 1 C10 1, 15 5, 15 14 Z" fill="#c96e38" stroke="#240f04" strokeWidth="1.4" />
          <rect x="4.2" y="14" width="11.6" height="22" rx="1" fill="#e6b84c" stroke="#261804" strokeWidth="1.4" />
        </g>
        <g transform="translate(16.5, 6) scale(0.78)">
          <path d="M5 14 C5 5, 10 1, 10 1 C10 1, 15 5, 15 14 Z" fill="#d97b43" stroke="#240f04" strokeWidth="1.4" />
          <rect x="4.2" y="14" width="11.6" height="22" rx="1" fill="#f5cc64" stroke="#261804" strokeWidth="1.4" />
        </g>
        <g transform="translate(27, 9) rotate(16 10 20) scale(0.74)">
          <path d="M5 14 C5 5, 10 1, 10 1 C10 1, 15 5, 15 14 Z" fill="#c96e38" stroke="#240f04" strokeWidth="1.4" />
          <rect x="4.2" y="14" width="11.6" height="22" rx="1" fill="#e6b84c" stroke="#261804" strokeWidth="1.4" />
        </g>
      </>
    )}
  </svg>
);

/**
 * Exibe as fichas físicas de 3 balas + 1 bala de um jogador junto com o contador numérico limpo.
 */
export const BulletChitsRow: React.FC<{
  hp: number;
  maxHp: number;
  size?: number;
}> = ({ hp, maxHp, size = 24 }) => {
  const threes = Math.floor(Math.max(0, hp) / 3);
  const ones = Math.max(0, hp) % 3;
  const chits: Array<1 | 3> = [
    ...Array.from({ length: threes }, () => 3 as const),
    ...Array.from({ length: ones }, () => 1 as const),
  ];

  return (
    <div className="chits-hp-group" title={`${hp} de ${maxHp} pontos de vida (balas)`}>
      <div className="chits-stack">
        {chits.map((val, idx) => (
          <BulletChitSvg key={idx} value={val} size={size} />
        ))}
      </div>
      <span className="chits-hp-num">
        <strong>{hp}</strong>/{maxHp}
      </span>
    </div>
  );
};

/**
 * Pilha física das 9 Flechas Indígenas espalhadas diretamente sobre o feltro verde.
 */
export const CentralArrowPile: React.FC<{ arrowPile: number }> = ({ arrowPile }) => {
  const angles = [-24, -17, -11, -5, 1, 7, 13, 19, 25];
  return (
    <div
      className={`felt-physical-pile ${arrowPile <= 2 ? 'felt-physical-pile--danger' : ''}`}
      title={`Pilha central: ${arrowPile} de 9 flechas restantes. Quando a última for pega, os indígenas atacam!`}
    >
      <div className="felt-arrows-fan" data-arrow-pile-anchor="true">
        {Array.from({ length: 9 }, (_, i) => {
          const present = i < arrowPile;
          return (
            <div
              key={i}
              className={`felt-arrow-token ${present ? 'is-on-felt' : 'is-taken'}`}
              style={{
                transform: `rotate(${angles[i]}deg) translateY(${Math.abs(i - 4) * 1.4}px)`,
              }}
            >
              <IndianArrowSvg className="felt-arrow-svg" />
            </div>
          );
        })}
      </div>
      <div className="felt-brass-plaque">
        <span>FLECHAS</span>
        <strong>{arrowPile} / 9</strong>
      </div>
    </div>
  );
};

/**
 * Reserva física de fichas de Bala (valor 3 e valor 1) sobre o feltro verde.
 */
export const CentralBulletPile: React.FC = () => {
  const scatter = [
    { v: 3 as const, x: -16, y: -6, r: -14 },
    { v: 1 as const, x: 14, y: -8, r: 18 },
    { v: 3 as const, x: 2, y: 5, r: 8 },
    { v: 1 as const, x: -18, y: 10, r: -25 },
    { v: 3 as const, x: 17, y: 9, r: -9 },
    { v: 1 as const, x: -2, y: -11, r: 4 },
  ];

  return (
    <div
      className="felt-physical-pile"
      title="Estoque central de fichas de bala (1 bala e 3 balas)"
    >
      <div className="felt-bullets-cluster">
        {scatter.map((item, idx) => (
          <div
            key={idx}
            className="felt-bullet-scatter-item"
            style={{
              transform: `translate(${item.x}px, ${item.y}px) rotate(${item.r}deg)`,
            }}
          >
            <BulletChitSvg value={item.v} size={31} />
          </div>
        ))}
      </div>
      <div className="felt-brass-plaque">
        <span>ESTOQUE</span>
        <strong>BALAS</strong>
      </div>
    </div>
  );
};
