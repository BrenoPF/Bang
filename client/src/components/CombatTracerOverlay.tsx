import React, { useEffect, useState } from 'react';
import { AlertTriangle, Crosshair, Flame } from 'lucide-react';
import { ArrowEvent, Player, ShotEvent } from '../../../shared/types';
import { IndianArrowSvg } from './TabletopTokens';

interface CombatTracerOverlayProps {
  shot: ShotEvent | null;
  arrowEvent: ArrowEvent | null;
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

function getAnchorCenter(selector: string): Point | null {
  const el = document.querySelector(selector);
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
  arrowEvent,
  localPlayerId,
  players,
}) => {
  const [rays, setRays] = useState<MeasuredRay[]>([]);
  const [arrowRay, setArrowRay] = useState<MeasuredRay | null>(null);

  // Mede trajetória de TIROS
  useEffect(() => {
    if (!shot) {
      setRays([]);
      return;
    }

    const measure = () => {
      const origin = getAnchorCenter(`[data-player-anchor="${shot.fromId}"]`);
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
        const dest = getAnchorCenter(`[data-player-anchor="${tid}"]`);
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

  // Mede trajetória da FLECHA voando da Pilha Central até o jogador que a recebeu!
  useEffect(() => {
    if (!arrowEvent) {
      setArrowRay(null);
      return;
    }

    const measureArrow = () => {
      const pileCenter =
        getAnchorCenter('[data-arrow-pile-anchor="true"]') ?? {
          x: window.innerWidth * 0.36,
          y: window.innerHeight * 0.45,
        };
      const dest = getAnchorCenter(`[data-player-anchor="${arrowEvent.targetId}"]`);
      if (!dest) return;
      const { startTrim, endTrim, angleDeg } = trimSegment(pileCenter, dest, 20, 32);
      setArrowRay({
        from: pileCenter,
        to: dest,
        startTrim,
        endTrim,
        angleDeg,
        isTargetingMe: arrowEvent.targetId === localPlayerId,
      });
    };

    measureArrow();
    const raf = requestAnimationFrame(measureArrow);
    window.addEventListener('resize', measureArrow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureArrow);
    };
  }, [arrowEvent, localPlayerId]);

  if (!shot && !arrowEvent) return null;

  const localPlayer = players.find((p) => p.id === localPlayerId);
  const hitsMe =
    shot &&
    (shot.toId === localPlayerId ||
      Boolean(
        shot.isGatling &&
          shot.fromId !== localPlayerId &&
          localPlayer?.isAlive &&
          localPlayer.characterId !== 'paul'
      ));
  const iAmAttacker = Boolean(shot && shot.fromId === localPlayerId);
  const arrowHitsMe = Boolean(arrowEvent && arrowEvent.targetId === localPlayerId);

  return (
    <div className="combat-overlay-root" aria-hidden="true">
      {/* Vinheta quando VOCÊ sofre tiro ou recebe flecha */}
      {hitsMe && <div className="combat-hit-vignette" />}
      {arrowHitsMe && !hitsMe && <div className="combat-arrow-vignette" />}

      {/* 1. BANNER EXPLÍCITO DE TIRO */}
      {shot && (
        <div
          key={`shot-banner-${shot.id}`}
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
      )}

      {/* 2. BANNER SUPER EXPLÍCITO DE FLECHA RECEBIDA */}
      {arrowEvent && !shot && (
        <div
          key={`arrow-banner-${arrowEvent.id}`}
          className={[
            'combat-alert-banner',
            arrowEvent.triggeredIndianAttack
              ? 'combat-alert-banner--danger'
              : arrowHitsMe
                ? 'combat-alert-banner--arrow-me'
                : 'combat-alert-banner--arrow-other',
          ].join(' ')}
        >
          <div className="combat-alert-banner__arrow-icon">
            {arrowEvent.triggeredIndianAttack ? (
              <AlertTriangle size={22} />
            ) : (
              <IndianArrowSvg className="banner-indian-arrow-svg" />
            )}
          </div>
          <div className="combat-alert-banner__content">
            <span className="combat-alert-banner__title">
              {arrowEvent.triggeredIndianAttack
                ? 'ÚLTIMA FLECHA! ATAQUE INDÍGENA!'
                : arrowHitsMe
                  ? `VOCÊ RECEBEU +${arrowEvent.count} ${
                      arrowEvent.count === 1 ? 'FLECHA INDÍGENA' : 'FLECHAS INDÍGENAS'
                    }!`
                  : `${arrowEvent.targetName.toUpperCase()} PEGOU +${arrowEvent.count} ${
                      arrowEvent.count === 1 ? 'FLECHA' : 'FLECHAS'
                    }!`}
            </span>
            <span className="combat-alert-banner__sub">
              {arrowEvent.triggeredIndianAttack
                ? 'Cada jogador perde 1 vida por flecha acumulada e as 9 flechas voltam à pilha!'
                : arrowHitsMe
                  ? `Agora você acumula ${arrowEvent.totalHeld} flecha(s) • Restam ${arrowEvent.pileLeft}/9 na pilha`
                  : `Acumula ${arrowEvent.totalHeld} flecha(s) • Restam ${arrowEvent.pileLeft}/9 na pilha`}
            </span>
          </div>
        </div>
      )}

      {/* 3. SVG EM TELA CHEIA: TIROS E VOO FÍSICO DA FLECHA */}
      {(rays.length > 0 || arrowRay) && (
        <svg className="combat-full-svg">
          <defs>
            <linearGradient id="combatRayDanger" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff9f1c" stopOpacity="0.35" />
              <stop offset="45%" stopColor="#ff4d38" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fff3b0" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="arrowRayGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2fb344" stopOpacity="0.25" />
              <stop offset="55%" stopColor="#74e38a" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#ffe066" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Trajetórias de Tiro */}
          {shot && rays.length > 0 && (
            <g key={`shot-svg-${shot.id}`}>
              <g transform={`translate(${rays[0].from.x}, ${rays[0].from.y})`}>
                <circle r="38" className="combat-attacker-halo" />
                <circle r="26" className="combat-attacker-core" />
              </g>

              {rays.map((ray, idx) => (
                <g key={idx}>
                  <line
                    x1={ray.startTrim.x}
                    y1={ray.startTrim.y}
                    x2={ray.endTrim.x}
                    y2={ray.endTrim.y}
                    className={`combat-ray-glow ${ray.isTargetingMe ? 'is-me' : ''}`}
                  />
                  <line
                    x1={ray.startTrim.x}
                    y1={ray.startTrim.y}
                    x2={ray.endTrim.x}
                    y2={ray.endTrim.y}
                    stroke="url(#combatRayDanger)"
                    className="combat-ray-core"
                  />
                  <circle r="6" fill="#fff6cc" stroke="#d92b24" strokeWidth="2.5">
                    <animateMotion
                      dur="0.42s"
                      repeatCount="2"
                      path={`M ${ray.startTrim.x} ${ray.startTrim.y} L ${ray.endTrim.x} ${ray.endTrim.y}`}
                    />
                  </circle>
                  <g
                    transform={`translate(${ray.endTrim.x}, ${ray.endTrim.y}) rotate(${ray.angleDeg})`}
                  >
                    <polygon points="0,0 -18,-9 -13,0 -18,9" className="combat-ray-arrowhead" />
                  </g>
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
            </g>
          )}

          {/* Voo explícito da FLECHA saindo da Pilha Central e cravando na carta do jogador! */}
          {arrowEvent && arrowRay && (
            <g key={`arrow-svg-${arrowEvent.id}`}>
              {/* Anel na Pilha Central de onde a flecha saiu */}
              <circle
                cx={arrowRay.from.x}
                cy={arrowRay.from.y}
                r="34"
                className="arrow-origin-ring"
              />

              {/* Rastro verde-dourado do voo da flecha */}
              <line
                x1={arrowRay.startTrim.x}
                y1={arrowRay.startTrim.y}
                x2={arrowRay.endTrim.x}
                y2={arrowRay.endTrim.y}
                className="arrow-flight-glow"
              />
              <line
                x1={arrowRay.startTrim.x}
                y1={arrowRay.startTrim.y}
                x2={arrowRay.endTrim.x}
                y2={arrowRay.endTrim.y}
                stroke="url(#arrowRayGrad)"
                className="arrow-flight-trail"
              />

              {/* Flecha física emplumada voando da pilha até o retrato */}
              <g>
                <g transform={`rotate(${arrowRay.angleDeg})`}>
                  <path
                    d="M-38 0 L-48 -8 H-34 L-28 0 L-34 8 H-48 Z"
                    fill="#2fb344"
                    stroke="#0b3815"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="-36"
                    y="-2.4"
                    width="42"
                    height="4.8"
                    rx="1.5"
                    fill="#d4a36a"
                    stroke="#291506"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="18,0 2,-8 5.5,0 2,8"
                    fill="#e9ecef"
                    stroke="#1b2024"
                    strokeWidth="1.4"
                  />
                </g>
                <animateMotion
                  dur="0.46s"
                  fill="freeze"
                  path={`M ${arrowRay.startTrim.x} ${arrowRay.startTrim.y} L ${arrowRay.endTrim.x} ${arrowRay.endTrim.y}`}
                />
              </g>

              {/* Anel pulsante verde-âmbar onde a flecha cravou */}
              <g transform={`translate(${arrowRay.to.x}, ${arrowRay.to.y})`}>
                <circle
                  r={arrowRay.isTargetingMe ? 46 : 36}
                  className="arrow-impact-ring"
                />
              </g>
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
