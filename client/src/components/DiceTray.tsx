import React, { useEffect, useRef, useState } from 'react';
import { Check, Clock, Dices, Flame, Lock, SkipForward } from 'lucide-react';
import { DieFace, DieSlot } from '../../../shared/types';
import { cryptoRandomFloat, cryptoRandomInt } from '../../../shared/engine/deck';
import { scheduleSingleDieBounceAudio } from '../utils/soundFx';

interface DiceTrayProps {
  dice: DieSlot[];
  rollsUsed: number;
  maxRolls: number;
  rollAnimId: number;
  isMyTurn: boolean;
  isRollPhase: boolean;
  turnPlayerName: string;
  turnCharacterName: string;
  turnSecondsLeft: number;
  turnProgressPct: number;
  activeDieIndex: number | null;
  canSlabDouble: boolean;
  slabDoubleChecked: boolean;
  skipLabel?: string | null;
  onSkipAction?: () => void;
  onToggleSlabDouble: () => void;
  onToggleKeep: (dieIndex: number) => void;
  onRoll: () => void;
  onFinishRolling: () => void;
}

const FACE_META: Record<DieFace, { name: string; tip: string }> = {
  flecha: {
    name: 'Flecha',
    tip: '1. Flecha Indígena (imediato): pegue 1 flecha. Na 9ª flecha, todos levam 1 dano por flecha!',
  },
  dinamite: {
    name: 'Dinamite',
    tip: '2. Dinamite: NÃO pode ser rerrolada! Com 3 ou mais, perde 1 vida e encerra as rerrolagens.',
  },
  alvo1: {
    name: 'Alvo 1',
    tip: '3A. Alvo "1": causa 1 de dano a um jogador a 1 lugar de distância (esquerda ou direita).',
  },
  alvo2: {
    name: 'Alvo 2',
    tip: '3B. Alvo "2": causa 1 de dano a um jogador a 2 lugares de distância (ou 1 se só restarem 2-3 vivos).',
  },
  cerveja: {
    name: 'Cerveja',
    tip: '4. Cerveja: qualquer jogador à sua escolha (inclusive você) ganha +1 ponto de vida.',
  },
  gatling: {
    name: 'Gatling',
    tip: '5. Metralhadora Gatling: com 3 ou mais, causa 1 de dano em todos os outros e descarta suas flechas!',
  },
};

const TARGET_CUBE_ROTATION: Record<DieFace, { rx: number; ry: number }> = {
  alvo1: { rx: 0, ry: 0 },
  alvo2: { rx: 0, ry: 180 },
  cerveja: { rx: 0, ry: -90 },
  dinamite: { rx: 0, ry: 90 },
  gatling: { rx: -90, ry: 0 },
  flecha: { rx: 90, ry: 0 },
};

interface RandomThrowProfile {
  tx: number;
  ty: number;
  endX: number;
  endY: number;
  startZRot: number;
  finalZRot: number;
  dropHeight: number;
  bounce1: number;
  bounce2: number;
  spinDeltaX: number;
  spinDeltaY: number;
  spinDeltaZ: number;
  duration: number;
  delay: number;
}

function randomSign(): number {
  return cryptoRandomInt(2) === 0 ? 1 : -1;
}

function createRandomThrowProfile(): RandomThrowProfile {
  // Ângulo de arremesso vindo de qualquer direção da mão sobre o feltro
  const angle = cryptoRandomFloat(-Math.PI * 0.92, -Math.PI * 0.08);
  const dist = cryptoRandomFloat(85, 165);
  return {
    tx: Math.cos(angle) * dist + cryptoRandomFloat(-28, 28),
    ty: Math.sin(angle) * dist + cryptoRandomFloat(-18, 32),
    endX: cryptoRandomFloat(-7.5, 7.5),
    endY: cryptoRandomFloat(-9.5, 9.5),
    startZRot: cryptoRandomFloat(-75, 75),
    finalZRot: cryptoRandomFloat(-23, 23),
    dropHeight: cryptoRandomFloat(122, 184),
    bounce1: cryptoRandomFloat(32, 58),
    bounce2: cryptoRandomFloat(8, 19),
    // Múltiplos de 360° com direção e quantidade de giros 100% aleatórios em X, Y e Z
    spinDeltaX: (2 + cryptoRandomInt(3)) * 360 * randomSign(),
    spinDeltaY: (2 + cryptoRandomInt(3)) * 360 * randomSign(),
    spinDeltaZ: (1 + cryptoRandomInt(2)) * 360 * randomSign(),
    duration: Math.round(cryptoRandomFloat(760, 1060)),
    delay: Math.round(cryptoRandomFloat(0, 115)),
  };
}

const CUBE_SIDES: Array<{ side: string; face: DieFace }> = [
  { side: 'front', face: 'alvo1' },
  { side: 'back', face: 'alvo2' },
  { side: 'right', face: 'cerveja' },
  { side: 'left', face: 'dinamite' },
  { side: 'top', face: 'gatling' },
  { side: 'bottom', face: 'flecha' },
];

/**
 * Gera quadros físicos analíticos (60fps suaves na GPU) com perfil aleatório único por dado e por lançamento:
 * - Trajetória, velocidade, direção de giro nos 3 eixos, altura dos quiques e pouso orgânico variados
 */
function buildSmoothPhysicsFrames(
  p: RandomThrowProfile,
  targetRx: number,
  targetRy: number
) {
  const STEPS = 32;
  const bodyFrames: Keyframe[] = [];
  const cubeFrames: Keyframe[] = [];
  const shadowFrames: Keyframe[] = [];

  const startRx = targetRx + p.spinDeltaX;
  const startRy = targetRy + p.spinDeltaY;
  const startRz = p.spinDeltaZ;

  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;

    // Curva exponencial suave de atrito horizontal sobre o feltro até a posição aleatória de repouso (endX, endY)
    const glideLeft = Math.pow(1 - t, 2.35);
    const x = p.endX + p.tx * glideLeft;
    const y = p.endY + p.ty * glideLeft;
    const zRot = p.finalZRot + (p.startZRot - p.finalZRot) * glideLeft;

    // Altura Z parabólica real com alturas aleatórias por dado
    let z = 0;
    if (t < 0.42) {
      const u = t / 0.42;
      z = p.dropHeight * (1 - u * u);
    } else if (t < 0.74) {
      const u = (t - 0.42) / 0.32;
      z = p.bounce1 * 4 * u * (1 - u);
    } else if (t < 0.94) {
      const u = (t - 0.74) / 0.2;
      z = p.bounce2 * 4 * u * (1 - u);
    } else {
      z = 0;
    }

    // Desaceleração rotacional contínua até pousar exatamente na face sorteada
    const spinEase = 1 - Math.pow(1 - t, 3.1);
    const rx = startRx + (targetRx - startRx) * spinEase;
    const ry = startRy + (targetRy - startRy) * spinEase;
    const rz = startRz * (1 - spinEase);

    const fade = t < 0.08 ? t / 0.08 : 1;

    bodyFrames.push({
      offset: t,
      opacity: fade,
      transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateZ(${zRot.toFixed(2)}deg)`,
    });

    cubeFrames.push({
      offset: t,
      transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
    });

    const heightRatio = z / Math.max(1, p.dropHeight);
    const shX = x + 3 + heightRatio * 20;
    const shY = y + 7 + heightRatio * 26;
    const shScale = 1 + heightRatio * 0.42;
    const shOpacity = fade * (0.86 - heightRatio * 0.58);

    shadowFrames.push({
      offset: t,
      opacity: Math.max(0.12, shOpacity),
      transform: `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0) scale(${shScale.toFixed(3)})`,
    });
  }

  return { bodyFrames, cubeFrames, shadowFrames };
}

export const DieFaceSvg: React.FC<{ face: DieFace }> = ({ face }) => {
  switch (face) {
    case 'alvo1':
    case 'alvo2':
      return (
        <svg viewBox="0 0 44 44" className="die-svg">
          <circle cx="22" cy="22" r="13" fill="none" stroke="#181512" strokeWidth="2.8" />
          <line x1="22" y1="4" x2="22" y2="12" stroke="#181512" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="22" y1="32" x2="22" y2="40" stroke="#181512" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="4" y1="22" x2="12" y2="22" stroke="#181512" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="32" y1="22" x2="40" y2="22" stroke="#181512" strokeWidth="2.8" strokeLinecap="round" />
          <text
            x="22"
            y="27.5"
            textAnchor="middle"
            fontSize="16"
            fontWeight="900"
            fill="#181512"
            fontFamily="Georgia, serif"
          >
            {face === 'alvo1' ? '1' : '2'}
          </text>
        </svg>
      );
    case 'cerveja':
      return (
        <svg viewBox="0 0 44 44" className="die-svg">
          <path
            d="M12 16 H28 L26.5 36 H13.5 Z"
            fill="#e86a14"
            stroke="#943703"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="17" y1="20" x2="17" y2="32" stroke="#b54606" strokeWidth="1.6" />
          <line x1="22" y1="20" x2="22" y2="32" stroke="#b54606" strokeWidth="1.6" />
          <path
            d="M28 19 H32.5 A3.5 3.5 0 0 1 36 22.5 V28.5 A3.5 3.5 0 0 1 32.5 32 H27"
            fill="none"
            stroke="#943703"
            strokeWidth="2.6"
          />
          <path
            d="M10.5 16 C10.5 10.5, 16 9, 20 11.5 C24 8, 30 10.5, 29.5 16 Z"
            fill="#fff9eb"
            stroke="#c24e08"
            strokeWidth="2"
          />
        </svg>
      );
    case 'dinamite':
      return (
        <svg viewBox="0 0 44 44" className="die-svg">
          <g transform="rotate(-26 22 24)">
            <rect x="12" y="19" width="24" height="8" rx="2.5" fill="#d9251d" stroke="#7d0f0a" strokeWidth="2" />
            <line x1="19" y1="19" x2="19" y2="27" stroke="#7d0f0a" strokeWidth="1.6" />
            <line x1="29" y1="19" x2="29" y2="27" stroke="#7d0f0a" strokeWidth="1.6" />
            <path d="M12 23 C7 23, 7 17, 4 16" fill="none" stroke="#2e241f" strokeWidth="2.2" />
            <polygon points="4,10 6,14 10,13 7,16 9,20 5,18 2,21 3,17 0,15 3,14" fill="#ff9f1c" />
          </g>
        </svg>
      );
    case 'gatling':
      return (
        <svg viewBox="0 0 44 44" className="die-svg">
          {[
            [14, 15],
            [30, 15],
            [22, 29],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r="5.6"
                fill="none"
                stroke="#1e5bb8"
                strokeWidth="2.1"
                strokeDasharray="2.6 1.7"
              />
              <circle cx={cx} cy={cy} r="2.1" fill="#1e5bb8" />
            </g>
          ))}
        </svg>
      );
    case 'flecha':
      return (
        <svg viewBox="0 0 44 44" className="die-svg">
          <line x1="22" y1="7" x2="22" y2="31" stroke="#177e36" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="22,38 15,26 29,26" fill="#177e36" />
          <path
            d="M17 9 L22 14 L27 9 M17 13 L22 18 L27 13"
            fill="none"
            stroke="#177e36"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

interface SingleDie3DProps {
  slot: DieSlot;
  idx: number;
  rolledCount: number;
  rollAnimId: number;
  rollsUsed: number;
  canToggleKeep: boolean;
  isResolvingThis: boolean;
  onToggleKeep: (dieIndex: number) => void;
}

const SingleDie3D: React.FC<SingleDie3DProps> = ({
  slot,
  idx,
  rolledCount,
  rollAnimId,
  rollsUsed,
  canToggleKeep,
  isResolvingThis,
  onToggleKeep,
}) => {
  const bodyRef = useRef<HTMLSpanElement | null>(null);
  const cubeRef = useRef<HTMLSpanElement | null>(null);
  const shadowRef = useRef<HTMLSpanElement | null>(null);
  const lastPlayedAnimRef = useRef<number>(0);

  const [restPose, setRestPose] = useState<{ endX: number; endY: number; rot: number }>(() => ({
    endX: cryptoRandomFloat(-5, 5),
    endY: cryptoRandomFloat(-5, 5),
    rot: cryptoRandomFloat(-16, 16),
  }));

  const meta = FACE_META[slot.face];
  const rot = TARGET_CUBE_ROTATION[slot.face];

  useEffect(() => {
    if (rollAnimId <= 0 || rollAnimId === lastPlayedAnimRef.current) return;
    lastPlayedAnimRef.current = rollAnimId;

    const shouldRollThisDie = rollsUsed === 1 || slot.justRolled;
    if (!shouldRollThisDie) return;

    const profile = createRandomThrowProfile();
    setRestPose({
      endX: profile.endX,
      endY: profile.endY,
      rot: profile.finalZRot,
    });

    // Agenda os quiques acústicos (feltro + carvalho + marfim) no exato milissegundo do impacto 3D
    scheduleSingleDieBounceAudio({
      delayMs: profile.delay,
      durationMs: profile.duration,
      pan: (idx - 2) * 0.22,
      multiDice: rolledCount >= 2,
    });

    const bodyEl = bodyRef.current;
    const cubeEl = cubeRef.current;
    const shadowEl = shadowRef.current;
    if (!bodyEl || !cubeEl || !shadowEl || typeof bodyEl.animate !== 'function') return;

    const { bodyFrames, cubeFrames, shadowFrames } = buildSmoothPhysicsFrames(
      profile,
      rot.rx,
      rot.ry
    );

    const timing: KeyframeAnimationOptions = {
      duration: profile.duration,
      delay: profile.delay,
      easing: 'linear',
      fill: 'backwards',
    };

    const a1 = bodyEl.animate(bodyFrames, timing);
    const a2 = cubeEl.animate(cubeFrames, timing);
    const a3 = shadowEl.animate(shadowFrames, timing);

    return () => {
      a1.cancel();
      a2.cancel();
      a3.cancel();
    };
  }, [rollAnimId, rollsUsed, slot.justRolled, slot.face, rot.rx, rot.ry, idx, rolledCount]);

  const sceneVars = {
    '--end-x': `${restPose.endX.toFixed(2)}px`,
    '--end-y': `${restPose.endY.toFixed(2)}px`,
    '--die-rot': `${restPose.rot.toFixed(2)}deg`,
    '--target-rx': `${rot.rx}deg`,
    '--target-ry': `${rot.ry}deg`,
  } as React.CSSProperties;

  const isDynamiteFace = rollsUsed > 0 && slot.face === 'dinamite';
  const isBlackjackDynamite = isDynamiteFace && !slot.lockedDynamite;

  return (
    <div className="die-slot-col">
      <button
        type="button"
        disabled={!canToggleKeep}
        onClick={() => onToggleKeep(slot.index)}
        style={sceneVars}
        className={[
          'die-3d-scene',
          rollsUsed === 0 ? 'die-3d-scene--preview' : '',
          slot.kept ? 'die-3d-scene--kept' : '',
          isDynamiteFace ? 'die-3d-scene--dynamite' : '',
          slot.lockedDynamite ? 'die-3d-scene--locked-bomb' : '',
          isResolvingThis ? 'die-3d-scene--resolving' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        title={
          slot.lockedDynamite
            ? 'DINAMITE TRAVADA: este dado NÃO pode ser rerrolado!'
            : isBlackjackDynamite
              ? 'Habilidade de João Carvão: clique apenas se quiser arriscar rerrolar esta Dinamite!'
              : meta.tip
        }
      >
        {rollsUsed > 0 && slot.lockedDynamite && (
          <span className="die-bomb-padlock" aria-hidden="true">
            <Lock size={11} />
          </span>
        )}
        <span ref={shadowRef} className="die-felt-shadow" aria-hidden="true" />
        <span ref={bodyRef} className="die-throw-body">
          <span ref={cubeRef} className="die-3d-cube">
            {CUBE_SIDES.map(({ side, face }) => (
              <span key={side} className={`die-cube-face die-cube-face--${side}`}>
                <DieFaceSvg face={face} />
              </span>
            ))}
          </span>
        </span>
      </button>

      {rollsUsed > 0 && (
        <span
          className={[
            'die-status-tag',
            slot.lockedDynamite
              ? 'die-status--locked'
              : isBlackjackDynamite && slot.kept
                ? 'die-status--locked'
                : slot.kept
                  ? 'die-status--kept'
                  : canToggleKeep
                    ? 'die-status--reroll'
                    : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {slot.lockedDynamite ? (
            <>
              <Lock size={10} /> BOMBA TRAVADA
            </>
          ) : isBlackjackDynamite ? (
            slot.kept ? (
              <>
                <Lock size={10} /> Bomba (João Carvão)
              </>
            ) : (
              'Rerrolar (João Carvão)'
            )
          ) : slot.kept ? (
            <>
              <Lock size={10} /> Mantido
            </>
          ) : canToggleKeep ? (
            'Rerrolar'
          ) : (
            meta.name
          )}
        </span>
      )}
    </div>
  );
};

export const DiceTray: React.FC<DiceTrayProps> = ({
  dice,
  rollsUsed,
  maxRolls,
  rollAnimId,
  isMyTurn,
  isRollPhase,
  turnPlayerName,
  turnCharacterName,
  turnSecondsLeft,
  turnProgressPct,
  activeDieIndex,
  canSlabDouble,
  slabDoubleChecked,
  skipLabel = null,
  onSkipAction,
  onToggleSlabDouble,
  onToggleKeep,
  onRoll,
  onFinishRolling,
}) => {
  const canToggleKeep = isMyTurn && isRollPhase && rollsUsed > 0 && rollsUsed < maxRolls;
  const rerollsLeft = Math.max(0, maxRolls - rollsUsed);
  const unkeptCount = dice.filter((d) => !d.kept && !d.lockedDynamite).length;
  const rolledCount =
    rollsUsed === 1 ? dice.length : dice.filter((d) => d.justRolled).length;

  const turnStatusSub = isMyTurn
    ? isRollPhase
      ? rollsUsed === 0
        ? 'Lance os 5 dados para começar'
        : `Rolagem ${rollsUsed}/${maxRolls} — clique nos dados para manter`
      : 'Clique em um alvo destacado para resolver'
    : isRollPhase
      ? rollsUsed === 0
        ? 'Preparando lançamento...'
        : `Rolagem ${rollsUsed} de ${maxRolls}...`
      : 'Escolhendo alvo na mesa...';

  const timerUrgencyClass =
    turnSecondsLeft <= 5
      ? 'is-urgent'
      : turnSecondsLeft <= 10
        ? 'is-warn'
        : '';

  return (
    <div className="felt-dice-zone">
      {/* Placa Central Nítida indicando DE QUEM É A VEZ + TEMPO RESTANTE */}
      <div
        className={`dice-turn-banner ${
          isMyTurn ? 'dice-turn-banner--mine' : 'dice-turn-banner--opponent'
        } ${timerUrgencyClass}`}
      >
        <div className="dice-turn-banner__top">
          <span className="dice-turn-banner__dot" />
          <Dices size={15} />
          <strong>
            {isMyTurn
              ? 'SUA VEZ DE JOGAR!'
              : `VEZ DE ${turnPlayerName.toUpperCase()}`}
          </strong>
          {!isMyTurn && turnCharacterName && (
            <span className="dice-turn-banner__char">({turnCharacterName})</span>
          )}
          {turnSecondsLeft > 0 && (
            <span className={`turn-clock-chip ${timerUrgencyClass}`}>
              <Clock size={12} />
              <span>{turnSecondsLeft}s</span>
            </span>
          )}
        </div>
        <span className="dice-turn-banner__sub">{turnStatusSub}</span>
        {turnSecondsLeft > 0 && (
          <div className="dice-turn-timer-track">
            <div
              className={`dice-turn-timer-fill ${timerUrgencyClass}`}
              style={{ width: `${turnProgressPct}%` }}
            />
          </div>
        )}
      </div>

      <div className="felt-dice-scatter">
        {dice.map((slot, idx) => (
          <SingleDie3D
            key={slot.index}
            slot={slot}
            idx={idx}
            rolledCount={rolledCount}
            rollAnimId={rollAnimId}
            rollsUsed={rollsUsed}
            canToggleKeep={canToggleKeep}
            isResolvingThis={activeDieIndex === slot.index}
            onToggleKeep={onToggleKeep}
          />
        ))}
      </div>

      {isMyTurn && isRollPhase && rollsUsed === 0 && (
        <button type="button" className="felt-roll-btn felt-roll-btn--xl" onClick={onRoll}>
          <Dices size={19} /> Rolar os 5 Dados
        </button>
      )}

      {isMyTurn && isRollPhase && rollsUsed > 0 && rerollsLeft > 0 && (
        <div className="dice-action-row">
          <button
            type="button"
            className="felt-roll-btn"
            disabled={unkeptCount === 0}
            onClick={onRoll}
          >
            <Dices size={16} /> Rerrolar {unkeptCount} Dado(s) ({rerollsLeft} rest.)
          </button>
          <button
            type="button"
            className="felt-accept-btn"
            onClick={onFinishRolling}
          >
            <Check size={16} /> Aceitar e Resolver
          </button>
        </div>
      )}

      {(canSlabDouble || skipLabel) && isMyTurn && (
        <div className="dice-action-row">
          {canSlabDouble && (
            <button
              type="button"
              className={`slab-double-btn ${slabDoubleChecked ? 'is-active' : ''}`}
              onClick={onToggleSlabDouble}
            >
              <Flame size={15} />
              {slabDoubleChecked
                ? 'Ceifador Slab ATIVO: Gastando 1 Cerveja para causar 2 de Dano!'
                : 'Usar 1 Cerveja para Dobrar este Tiro (2 de Dano)'}
            </button>
          )}
          {skipLabel && onSkipAction && (
            <button
              type="button"
              className="felt-skip-btn"
              onClick={onSkipAction}
              title="Pular e não usar este dado nesta rodada"
            >
              <SkipForward size={15} /> {skipLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
