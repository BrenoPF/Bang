import React from 'react';
import { DieSlot, Player, ShotEvent } from '../../../shared/types';
import { ActionVfxEvent, ActionVfxOverlay } from './ActionVfxOverlay';
import { DiceTray } from './DiceTray';
import { PlayerSeat, SeatCombatState } from './PlayerSeat';
import { CentralArrowPile, CentralBulletPile } from './TabletopTokens';

interface OvalTableProps {
  localPlayerId: string;
  currentTurnPlayerId: string;
  activeActorId: string;
  turnPlayerName: string;
  turnCharacterName: string;
  turnSecondsLeft: number;
  turnProgressPct: number;
  opponents: Player[];
  distances: Record<string, number>;
  validTargetIds: Set<string>;
  targetMode: 'none' | 'attack' | 'heal' | 'arrow';
  arrowPile: number;
  guidanceText: string;
  dice: DieSlot[];
  rollsUsed: number;
  maxRolls: number;
  rollAnimId: number;
  isMyTurn: boolean;
  isRollPhase: boolean;
  activeDieIndex: number | null;
  canSlabDouble: boolean;
  slabDoubleChecked: boolean;
  skipLabel?: string | null;
  vfx: ActionVfxEvent | null;
  activeShot: ShotEvent | null;
  recoil: boolean;
  onSkipAction?: () => void;
  onToggleSlabDouble: () => void;
  onToggleKeepDie: (idx: number) => void;
  onRollDice: () => void;
  onFinishRolling: () => void;
  onSelectTarget: (player: Player) => void;
}

/**
 * Posiciona os 2 a 7 oponentes exatamente sobre a borda de couro costurado da mesa (sem sobrepor o centro).
 */
export function getOpponentCoords(
  index: number,
  totalOpponents: number
): { x: number; y: number } {
  const layouts: Record<number, Array<{ x: number; y: number }>> = {
    2: [
      { x: 27, y: 16 },
      { x: 73, y: 16 },
    ],
    3: [
      { x: 12, y: 58 },
      { x: 50, y: 14 },
      { x: 88, y: 58 },
    ],
    4: [
      { x: 12, y: 63 },
      { x: 31, y: 15 },
      { x: 69, y: 15 },
      { x: 88, y: 63 },
    ],
    5: [
      { x: 11, y: 67 },
      { x: 22, y: 17 },
      { x: 50, y: 13 },
      { x: 78, y: 17 },
      { x: 89, y: 67 },
    ],
    6: [
      { x: 11, y: 72 },
      { x: 14, y: 27 },
      { x: 37, y: 13 },
      { x: 63, y: 13 },
      { x: 86, y: 27 },
      { x: 89, y: 72 },
    ],
    7: [
      { x: 11, y: 75 },
      { x: 12, y: 34 },
      { x: 30, y: 14 },
      { x: 50, y: 12 },
      { x: 70, y: 14 },
      { x: 88, y: 34 },
      { x: 89, y: 75 },
    ],
  };

  const preset = layouts[totalOpponents];
  if (preset && preset[index]) return preset[index];

  const startDeg = 190;
  const endDeg = -10;
  const step = totalOpponents > 1 ? (endDeg - startDeg) / (totalOpponents - 1) : 0;
  const rad = ((startDeg + step * index) * Math.PI) / 180;
  return {
    x: 50 + 41 * Math.cos(rad),
    y: 52 - 41 * Math.sin(rad),
  };
}

export const OvalTable: React.FC<OvalTableProps> = ({
  localPlayerId,
  currentTurnPlayerId,
  activeActorId,
  turnPlayerName,
  turnCharacterName,
  turnSecondsLeft,
  turnProgressPct,
  opponents,
  distances,
  validTargetIds,
  targetMode,
  arrowPile,
  guidanceText,
  dice,
  rollsUsed,
  maxRolls,
  rollAnimId,
  isMyTurn,
  isRollPhase,
  activeDieIndex,
  canSlabDouble,
  slabDoubleChecked,
  skipLabel = null,
  vfx,
  activeShot,
  recoil,
  onSkipAction,
  onToggleSlabDouble,
  onToggleKeepDie,
  onRollDice,
  onFinishRolling,
  onSelectTarget,
}) => {
  const getPlayerCoord = (pid: string): { x: number; y: number } => {
    if (pid === localPlayerId) return { x: 24, y: 99 };
    const idx = opponents.findIndex((o) => o.id === pid);
    if (idx === -1) return { x: 50, y: 52 };
    return getOpponentCoords(idx, opponents.length);
  };

  const turnTargetCoord = currentTurnPlayerId ? getPlayerCoord(currentTurnPlayerId) : null;

  const getSeatCombatState = (opp: Player): SeatCombatState => {
    if (!activeShot) return null;
    if (activeShot.fromId === opp.id) {
      const hitsLocal =
        activeShot.toId === localPlayerId ||
        Boolean(activeShot.isGatling && activeShot.fromId !== localPlayerId);
      return hitsLocal ? 'attacking-me' : 'attacking-other';
    }
    if (
      activeShot.toId === opp.id ||
      (activeShot.isGatling && opp.isAlive && opp.characterId !== 'paul')
    ) {
      return 'victim';
    }
    return null;
  };

  return (
    <div className={`arena-stage ${recoil ? 'arena-stage--recoil' : ''}`}>
      <ActionVfxOverlay vfx={vfx} />

      {/* Faixa de status posicionada no topo da madeira */}
      <div className={`top-status-plaque ${isMyTurn ? 'top-status-plaque--mine' : ''}`}>
        {guidanceText}
      </div>

      <div className="arena-table-shell">
        {/* Feixe guia de luz no feltro apontando dos dados para o jogador da vez */}
        {turnTargetCoord && (
          <svg
            className="turn-spotlight-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="turnBeamGrad"
                x1="50%"
                y1="54%"
                x2={`${turnTargetCoord.x}%`}
                y2={`${turnTargetCoord.y}%`}
                gradientUnits="userSpaceOnUse"
              >
                <stop
                  offset="0%"
                  stopColor={isMyTurn ? '#57d982' : '#ffd573'}
                  stopOpacity="0.06"
                />
                <stop
                  offset="100%"
                  stopColor={isMyTurn ? '#57d982' : '#ffd573'}
                  stopOpacity="0.52"
                />
              </linearGradient>
            </defs>
            <line
              x1={50}
              y1={54}
              x2={turnTargetCoord.x}
              y2={turnTargetCoord.y}
              stroke="url(#turnBeamGrad)"
              strokeWidth="1.35"
              strokeDasharray="2.2 1.6"
              strokeLinecap="round"
              className="turn-spotlight-line"
            />
            <circle
              cx={turnTargetCoord.x}
              cy={turnTargetCoord.y}
              r="3.2"
              fill={isMyTurn ? 'rgba(87, 217, 130, 0.35)' : 'rgba(255, 213, 115, 0.35)'}
            />
          </svg>
        )}

        {/* Elementos físicos apoiados diretamente sobre o feltro verde real da mesa */}
        <div className="felt-center-layout">
          <CentralArrowPile arrowPile={arrowPile} />

          <DiceTray
            dice={dice}
            rollsUsed={rollsUsed}
            maxRolls={maxRolls}
            rollAnimId={rollAnimId}
            isMyTurn={isMyTurn}
            isRollPhase={isRollPhase}
            turnPlayerName={turnPlayerName}
            turnCharacterName={turnCharacterName}
            turnSecondsLeft={turnSecondsLeft}
            turnProgressPct={turnProgressPct}
            activeDieIndex={activeDieIndex}
            canSlabDouble={canSlabDouble}
            slabDoubleChecked={slabDoubleChecked}
            skipLabel={skipLabel}
            onSkipAction={onSkipAction}
            onToggleSlabDouble={onToggleSlabDouble}
            onToggleKeep={onToggleKeepDie}
            onRoll={onRollDice}
            onFinishRolling={onFinishRolling}
          />

          <CentralBulletPile />
        </div>

        {/* Cartas físicas dos oponentes dispostas na borda de couro da mesa */}
        <div className="arena-seats-layer">
          {opponents.map((opp, idx) => {
            const pos = getOpponentCoords(idx, opponents.length);
            const isTarget = validTargetIds.has(opp.id);
            return (
              <PlayerSeat
                key={opp.id}
                player={opp}
                distance={distances[opp.id] ?? 1}
                targetMode={isTarget ? targetMode : 'none'}
                combatState={getSeatCombatState(opp)}
                isActingNow={activeActorId === opp.id}
                turnSecondsLeft={turnSecondsLeft}
                turnProgressPct={turnProgressPct}
                onSelectTarget={onSelectTarget}
                positionStyle={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
