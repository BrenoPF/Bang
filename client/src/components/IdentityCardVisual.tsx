import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ROLE_LABEL, Role } from '../../../shared/types';

interface IdentityCardVisualProps {
  role: Role | 'oculto';
  faceDown?: boolean;
  size?: 'sm' | 'lg';
  onClick?: () => void;
}

export const ROLE_GOAL: Record<Role, string> = {
  xerife: 'Elimine todos os Fora da Lei e Renegados',
  assistente: 'Proteja e ajude o Xerife a vencer',
  fora_da_lei: 'Elimine o Xerife para vencer',
  renegado: 'Sobreviva por último na mesa',
};

const RoleCrestSvg: React.FC<{ role: Role }> = ({ role }) => {
  switch (role) {
    case 'xerife':
      return (
        <svg viewBox="0 0 100 100" className="id-crest-svg" aria-hidden="true">
          <defs>
            <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="45%" stopColor="#e6ac2e" />
              <stop offset="100%" stopColor="#8c5808" />
            </linearGradient>
          </defs>
          {/* Halo solar sutil */}
          <circle cx="50" cy="50" r="36" fill="rgba(255, 232, 150, 0.16)" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255, 232, 150, 0.4)" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Estrela de Xerife de 6 pontas lapidada com esferas nas pontas */}
          <polygon
            points="50,14 58,34 80,32 65,50 80,68 58,66 50,86 42,66 20,68 35,50 20,32 42,34"
            fill="url(#crestGold)"
            stroke="#362003"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {[
            [50, 13],
            [81, 31],
            [81, 69],
            [50, 87],
            [19, 69],
            [19, 31],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3" fill="url(#crestGold)" stroke="#362003" strokeWidth="1.3" />
          ))}
          <circle cx="50" cy="50" r="12" fill="none" stroke="#4a2c04" strokeWidth="1.6" />
          <circle cx="50" cy="50" r="4" fill="#4a2c04" />
        </svg>
      );

    case 'assistente':
      return (
        <svg viewBox="0 0 100 100" className="id-crest-svg" aria-hidden="true">
          <defs>
            <linearGradient id="crestSilver" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#b8c7d4" />
              <stop offset="100%" stopColor="#5c6f7e" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="35" fill="rgba(180, 215, 245, 0.14)" />
          {/* Escudo de Delegado / Assistente com estrela central */}
          <path
            d="M50 14 L80 26 V52 C80 71, 66 83, 50 90 C34 83, 20 71, 20 52 V26 Z"
            fill="url(#crestSilver)"
            stroke="#162636"
            strokeWidth="2.2"
          />
          <path
            d="M50 20 L74 30 V51 C74 67, 62 77, 50 83 C38 77, 26 67, 26 51 V30 Z"
            fill="#1f4970"
            stroke="#d9e6f2"
            strokeWidth="1.2"
          />
          <polygon
            points="50,31 55,44 69,44 58,52 62,66 50,58 38,66 42,52 31,44 45,44"
            fill="#f5ca56"
            stroke="#241604"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'fora_da_lei':
      return (
        <svg viewBox="0 0 100 100" className="id-crest-svg" aria-hidden="true">
          <defs>
            <linearGradient id="crestSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8ed" />
              <stop offset="50%" stopColor="#7c8994" />
              <stop offset="100%" stopColor="#2c3338" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="35" fill="rgba(255, 165, 145, 0.14)" />
          {/* Revólveres cruzados detalhados */}
          <g transform="rotate(-34 50 54)">
            <rect x="18" y="49" width="64" height="7" rx="1.5" fill="url(#crestSteel)" stroke="#140d0a" strokeWidth="1.6" />
            <rect x="30" y="48" width="15" height="11" rx="2" fill="url(#crestSteel)" stroke="#140d0a" strokeWidth="1.5" />
            <path d="M22 53 L13 73 C13 77, 21 78, 24 73 L30 57 Z" fill="#6e3b19" stroke="#140d0a" strokeWidth="1.5" />
          </g>
          <g transform="scale(-1,1) translate(-100,0) rotate(-34 50 54)">
            <rect x="18" y="49" width="64" height="7" rx="1.5" fill="url(#crestSteel)" stroke="#140d0a" strokeWidth="1.6" />
            <rect x="30" y="48" width="15" height="11" rx="2" fill="url(#crestSteel)" stroke="#140d0a" strokeWidth="1.5" />
            <path d="M22 53 L13 73 C13 77, 21 78, 24 73 L30 57 Z" fill="#6e3b19" stroke="#140d0a" strokeWidth="1.5" />
          </g>
          {/* Chapéu de caubói + bandana vermelha no centro */}
          <path d="M36 46 Q50 53 64 46 L50 70 Z" fill="#d93226" stroke="#1a0a08" strokeWidth="1.8" />
          <ellipse cx="50" cy="40" rx="25" ry="6" fill="#21140c" stroke="#f5d5b8" strokeWidth="1.2" />
          <path d="M36 39 L40 24 Q50 20 60 24 L64 39 Z" fill="#2b1a10" stroke="#f5d5b8" strokeWidth="1.2" />
        </svg>
      );

    case 'renegado':
      return (
        <svg viewBox="0 0 100 100" className="id-crest-svg" aria-hidden="true">
          {/* Lua cheia + Coiote/Lobo solitário e cartas marcadas */}
          <circle cx="50" cy="46" r="28" fill="#f7dca1" opacity="0.9" />
          <path
            d="M28 80 L36 58 L33 46 L42 36 L47 26 L52 34 L60 32 L58 43 L66 50 L60 56 L68 80 Z"
            fill="#1b1121"
            stroke="#f7dca1"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M18 78 Q50 70 82 78 L86 86 H14 Z" fill="#2a1933" stroke="#d4a359" strokeWidth="1.3" />
        </svg>
      );
  }
};

export const IdentityCardVisual: React.FC<IdentityCardVisualProps> = ({
  role,
  faceDown = false,
  size = 'lg',
  onClick,
}) => {
  const showBack = faceDown || role === 'oculto';
  const r: Role = role === 'oculto' ? 'fora_da_lei' : role;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={[
        'id-card',
        `id-card--${size}`,
        showBack ? 'id-card--back' : `id-card--${r}`,
        onClick ? 'id-card--clickable' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={
        onClick
          ? 'Clique para ocultar ou mostrar sua Função na mesa'
          : showBack
            ? 'Função Secreta'
            : `${ROLE_LABEL[r]} — ${ROLE_GOAL[r]}`
      }
    >
      {showBack ? (
        <div className="id-card__back-inner">
          <div className="id-card__back-ornament">
            <span className="id-card__back-logo">P&amp;C</span>
            {size === 'lg' && (
              <span className="id-card__back-sub">
                <EyeOff size={11} /> FUNÇÃO OCULTA
              </span>
            )}
          </div>
        </div>
      ) : (
        <>
          {size === 'lg' && (
            <div className="id-card__eyebrow">
              <span>SUA FUNÇÃO</span>
              <Eye size={11} />
            </div>
          )}

          <div className="id-card__role-header">
            <span>{ROLE_LABEL[r].toUpperCase()}</span>
          </div>

          <div className="id-card__crest-wrap">
            <RoleCrestSvg role={r} />
          </div>

          {size === 'lg' && <div className="id-card__goal">{ROLE_GOAL[r]}</div>}
        </>
      )}
    </Wrapper>
  );
};
