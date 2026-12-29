import React, { useEffect, useState } from 'react';
import { Crosshair, Flame } from 'lucide-react';
import { Player, ShotEvent } from '../../../shared/types';

interface CombatTracerOverlayProps {
  shot: ShotEvent | null;
  localPlayerId: string;
  players: Player[];
}

interface Point {
  x: number;
  y: number;
}

interface MeasuredRay {
  from: Point;
  to: Point;
  startTrim: Point;
  endTrim: Point;
  angleDeg: number;
  isTargetingMe: boolean;
}

function getAnchorCenter(playerId: string): Point | null {
  const el = document.querySelector(`[data-player-anchor="${playerId}"]`);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function trimSegment(from: Point, to: Point, padStart: number, padEnd: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (dist <= padStart + padEnd + 16) {
    return { startTrim: from, endTrim: to, angleDeg };
  }
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    startTrim: { x: from.x + ux * padStart, y: from.y + uy * padStart },
    endTrim: { x: to.x - ux * padEnd, y: to.y - uy * padEnd },
    angleDeg,
  };
}

export const CombatTracerOverlay: React.FC<CombatTracerOverlayProps> = ({
  shot,
  localPlayerId,
  players,
}) => {
  const [rays, setRays] = useState<MeasuredRay[]>([]);

  useEffect(() => {
    if (!shot) {
      setRays([]);
      return;
    }

    const measure = () => {
      const origin = getAnchorCenter(shot.fromId);
      if (!origin) return;

      const targetIds = shot.isGatling
        ? players
            .filter(
              (p) =>
                p.isAlive &&
                p.id !== shot.fromId &&
                p.characterId !== 'paul'
            )
            .map((p) => p.id)
        : [shot.toId];

      const nextRays: MeasuredRay[] = [];
      for (const tid of targetIds) {
        const dest = getAnchorCenter(tid);
        if (!dest) continue;
        const { startTrim, endTrim, angleDeg } = trimSegment(origin, dest, 34, 38);
        nextRays.push({
          from: origin,
          to: dest,
          startTrim,
          endTrim,
          angleDeg,
          isTargetingMe: tid === localPlayerId,
        });
      }
      setRays(nextRays);
    };

    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [shot, localPlayerId, players]);

  if (!shot) return null;

  const localPlayer = players.find((p) => p.id === localPlayerId);
  const hitsMe =
    shot.toId === localPlayerId ||
    Boolean(
      shot.isGatling &&
        shot.fromId !== localPlayerId &&
        localPlayer?.isAlive &&
        localPlayer.characterId !== 'paul'
    );
  const iAmAttacker = shot.fromId === localPlayerId;

  return (
    <div key={shot.id} className="combat-overlay-root" aria-hidden="true">
      {/* Vinheta vermelha nas bordas da tela quando VOCÊ sofre um ataque */}
      {hitsMe && <div className="combat-hit-vignette" />}

      {/* Banner central super nítido dizendo QUEM atacou QUEM */}
      <div
        className={[
          'combat-alert-banner',
          hitsMe
            ? 'combat-alert-banner--danger'
            : iAmAttacker
              ? 'combat-alert-banner--outgoing'
              : 'combat-alert-banner--table',
        ].join(' ')}
      >
        <div className="combat-alert-banner__icon">
          {shot.isGatling ? <Flame size={22} /> : <Crosshair size={22} />}
        </div>
        <div className="combat-alert-banner__content">
          <span className="combat-alert-banner__title">
            {hitsMe
              ? `${shot.fromName.toUpperCase()} ATACOU VOCÊ!`
              : iAmAttacker
                ? `VOCÊ ATACOU ${shot.isGatling ? 'TODA A MESA' : shot.toName.toUpperCase()}!`
                : `${shot.fromName.toUpperCase()} ATACOU ${
                    shot.isGatling ? 'TODA A MESA' : shot.toName.toUpperCase()
                  }!`}
          </span>
          <span className="combat-alert-banner__sub">
            {shot.fromCharacterName} • -{shot.damage}{' '}
            {shot.damage === 1 ? 'Bala de Vida' : 'Balas de Vida'} ({shot.weaponLabel})
          </span>
        </div>
      </div>

      {/* Trajetória luminosa pixel-a-pixel do Retrato do Atacante até o Alvo */}
      {rays.length > 0 && (
        <svg className="combat-full-svg">
          <defs>
            <linearGradient id="combatRayDanger" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff9f1c" stopOpacity="0.35" />
              <stop offset="45%" stopColor="#ff4d38" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fff3b0" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Anel de disparo no Atacante */}
          <g transform={`translate(${rays[0].from.x}, ${rays[0].from.y})`}>
            <circle r="38" className="combat-attacker-halo" />
            <circle r="26" className="combat-attacker-core" />
          </g>

          {rays.map((ray, idx) => (
            <g key={idx}>
              {/* Brilho externo da trajetória */}
              <line
                x1={ray.startTrim.x}
                y1={ray.startTrim.y}
                x2={ray.endTrim.x}
                y2={ray.endTrim.y}
                className={`combat-ray-glow ${ray.isTargetingMe ? 'is-me' : ''}`}
              />

              {/* Linha principal tracejada animada */}
              <line
                x1={ray.startTrim.x}
                y1={ray.startTrim.y}
                x2={ray.endTrim.x}
                y2={ray.endTrim.y}
                stroke="url(#combatRayDanger)"
                className="combat-ray-core"
              />

              {/* Projétil viajando do atacante até o alvo */}
              <circle r="6" fill="#fff6cc" stroke="#d92b24" strokeWidth="2.5">
                <animateMotion
                  dur="0.42s"
                  repeatCount="2"
                  path={`M ${ray.startTrim.x} ${ray.startTrim.y} L ${ray.endTrim.x} ${ray.endTrim.y}`}
                />
              </circle>

              {/* Ponta de seta nítida apontando para quem levou o tiro */}
              <g
                transform={`translate(${ray.endTrim.x}, ${ray.endTrim.y}) rotate(${ray.angleDeg})`}
              >
                <polygon
                  points="0,0 -18,-9 -13,0 -18,9"
                  className="combat-ray-arrowhead"
                />
              </g>

              {/* Mira de impacto pulsando sobre o alvo */}
              <g transform={`translate(${ray.to.x}, ${ray.to.y})`}>
                <circle
                  r={ray.isTargetingMe ? 44 : 34}
                  className={`combat-target-reticle ${ray.isTargetingMe ? 'is-me' : ''}`}
                />
                <line x1="-22" y1="0" x2="-10" y2="0" className="combat-reticle-tick" />
                <line x1="10" y1="0" x2="22" y2="0" className="combat-reticle-tick" />
                <line x1="0" y1="-22" x2="0" y2="-10" className="combat-reticle-tick" />
                <line x1="0" y1="10" x2="0" y2="22" className="combat-reticle-tick" />
              </g>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
};
