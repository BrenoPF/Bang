import React, { useEffect, useRef, useState } from 'react';
import { Clock, Crosshair, Dices, Flame, Heart, Skull, Star } from 'lucide-react';
import { Player, ROLE_LABEL } from '../../../shared/types';
import { GunslingerPortrait } from './GunslingerPortrait';
import { IdentityCardVisual } from './IdentityCardVisual';
import { BrassCartridgeSvg, BulletChitsRow, IndianArrowSvg } from './TabletopTokens';

export type SeatCombatState = 'attacking-me' | 'attacking-other' | 'victim' | null;

interface PlayerSeatProps {
  player: Player;
  distance: number;
  targetMode: 'none' | 'attack' | 'heal' | 'arrow';
  combatState?: SeatCombatState;
  isActingNow?: boolean;
  turnSecondsLeft?: number;
  turnProgressPct?: number;
  onSelectTarget?: (player: Player) => void;
  positionStyle?: React.CSSProperties;
}

export const PlayerSeat: React.FC<PlayerSeatProps> = ({
  player,
  distance,
  targetMode,
  combatState = null,
  isActingNow = false,
  turnSecondsLeft = 0,
  turnProgressPct = 100,
  onSelectTarget,
  positionStyle,
}) => {
  const isSheriff = player.role === 'xerife';
  const isDead = !player.isAlive;
  const isValidTarget = targetMode !== 'none';
  const prevHp = useRef(player.hp);
  const prevArrows = useRef(player.arrows);
  const [floatTag, setFloatTag] = useState<{ text: string; kind: 'dmg' | 'heal' } | null>(null);
  const [arrowFloat, setArrowFloat] = useState<{ text: string; gained: boolean } | null>(null);

  useEffect(() => {
    const diff = player.hp - prevHp.current;
    prevHp.current = player.hp;
    if (diff < 0) {
      setFloatTag({ text: `${diff}`, kind: 'dmg' });
      const t = setTimeout(() => setFloatTag(null), 1500);
      return () => clearTimeout(t);
    }
    if (diff > 0) {
      setFloatTag({ text: `+${diff}`, kind: 'heal' });
      const t = setTimeout(() => setFloatTag(null), 1400);
      return () => clearTimeout(t);
    }
  }, [player.hp]);

  useEffect(() => {
    const diff = player.arrows - prevArrows.current;
    prevArrows.current = player.arrows;
    if (diff > 0) {
      setArrowFloat({
        text: `+${diff} ${diff === 1 ? 'FLECHA!' : 'FLECHAS!'}`,
        gained: true,
      });
      const t = setTimeout(() => setArrowFloat(null), 1950);
      return () => clearTimeout(t);
    }
    if (diff < 0 && player.isAlive) {
      setArrowFloat({
        text: player.arrows === 0 ? '0 FLECHAS' : `${diff} FLECHA`,
        gained: false,
      });
      const t = setTimeout(() => setArrowFloat(null), 1400);
      return () => clearTimeout(t);
    }
  }, [player.arrows, player.isAlive]);

  const hpPercent = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));
  const isAttacker = combatState === 'attacking-me' || combatState === 'attacking-other';
  const isHit = combatState === 'victim' || floatTag?.kind === 'dmg';
  const showActiveTurn = !isDead && (player.isTurn || isActingNow);
  const timerUrgency =
    turnSecondsLeft <= 5 ? 'is-urgent' : turnSecondsLeft <= 10 ? 'is-warn' : '';

  return (
    <div
      style={positionStyle}
      className={[
        'table-seat-mat',
        isSheriff ? 'table-seat-mat--sheriff' : '',
        isDead ? 'table-seat-mat--dead' : '',
        showActiveTurn ? 'table-seat-mat--turn' : '',
        combatState === 'attacking-me' ? 'table-seat-mat--attacker-me' : '',
        combatState === 'attacking-other' ? 'table-seat-mat--attacker' : '',
        isValidTarget ? `table-seat-mat--target table-seat-mat--target-${targetMode}` : '',
        isHit ? 'table-seat-mat--hit' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => {
        if (isValidTarget && onSelectTarget) onSelectTarget(player);
      }}
      role={isValidTarget ? 'button' : undefined}
      tabIndex={isValidTarget ? 0 : undefined}
      title={`${player.characterName} — ${player.characterAbility}`}
    >
      {floatTag && (
        <div className={`seat-float-chip seat-float-chip--${floatTag.kind}`}>
          <span>{floatTag.text}</span>
          <BrassCartridgeSvg className="float-bullet-svg" />
        </div>
      )}

      {arrowFloat && (
        <div
          className={`seat-arrow-float ${
            arrowFloat.gained ? 'seat-arrow-float--gain' : 'seat-arrow-float--drop'
          }`}
        >
          <IndianArrowSvg className="float-arrow-svg" />
          <span>{arrowFloat.text}</span>
        </div>
      )}

      {/* Crachá de ALTA VISIBILIDADE: Atacante atual OU Jogador da Vez com Relógio */}
      {!isDead && combatState === 'attacking-me' && (
        <div className="seat-live-beacon seat-live-beacon--attack-me">
          <Crosshair size={13} />
          <span>ATACOU VOCÊ!</span>
        </div>
      )}

      {!isDead && combatState === 'attacking-other' && (
        <div className="seat-live-beacon seat-live-beacon--attack-other">
          <Flame size={13} />
          <span>DISPAROU!</span>
        </div>
      )}

      {!isDead && !isAttacker && showActiveTurn && (
        <div className={`seat-live-beacon seat-live-beacon--turn ${timerUrgency}`}>
          <Dices size={13} />
          <span>VEZ DE {player.name.toUpperCase()}</span>
          {turnSecondsLeft > 0 && (
            <span className={`beacon-seconds ${timerUrgency}`}>
              <Clock size={11} />
              {turnSecondsLeft}s
            </span>
          )}
        </div>
      )}

      {/* Etiqueta de Função Revelada no Topo (Xerife ou modo 3J) */}
      {!isDead && player.role !== 'oculto' && (
        <div className={`seat-public-role seat-public-role--${player.role}`}>
          {isSheriff && <Star size={11} fill="currentColor" />}
          <span>{ROLE_LABEL[player.role].toUpperCase()}</span>
        </div>
      )}

      <div className="seat-cards-pair">
        <div className="seat-id-tuck">
          <IdentityCardVisual role={player.role} size="sm" />
        </div>

        <div className="seat-char-card">
          {/* Cantoneiras decorativas de latão estilo carta colecionável */}
          <span className="western-corner western-corner--tl" aria-hidden="true" />
          <span className="western-corner western-corner--tr" aria-hidden="true" />
          <span className="western-corner western-corner--bl" aria-hidden="true" />
          <span className="western-corner western-corner--br" aria-hidden="true" />

          <div className="seat-char-card__portrait" data-player-anchor={player.id}>
            <GunslingerPortrait
              characterId={player.characterId}
              isDead={isDead}
              variant="bust"
            />
          </div>

          <div className="seat-char-card__info">
            <div className="seat-char-card__header">
              <span className="seat-player-name">{player.name}</span>
              {!isDead && <span className="seat-dist-chip">Dist {distance}</span>}
            </div>

            <div className="seat-char-titles-block">
              <span className="seat-char-title">{player.characterName}</span>
              <p className="seat-ability-snippet">{player.characterAbility}</p>
            </div>

            {!isDead ? (
              <div className="seat-vitals-block">
                <div className="seat-hp-mini-track">
                  <div
                    className={`seat-hp-mini-fill ${hpPercent <= 35 ? 'is-low' : ''}`}
                    style={{ width: `${hpPercent}%` }}
                  />
                </div>
                <BulletChitsRow hp={player.hp} maxHp={player.maxHp} size={25} />
              </div>
            ) : (
              <div className="seat-eliminated-stamp">
                <Skull size={12} />
                <span>
                  {player.role !== 'oculto' ? ROLE_LABEL[player.role].toUpperCase() : 'MORTO'}
                </span>
              </div>
            )}
          </div>

          {/* Barra regressiva de tempo integrada na base do card ativo */}
          {showActiveTurn && turnSecondsLeft > 0 && (
            <div className="card-bottom-timer">
              <div
                className={`card-bottom-timer__fill ${timerUrgency}`}
                style={{ width: `${turnProgressPct}%` }}
              />
            </div>
          )}

          {isValidTarget && (
            <div className={`seat-target-overlay seat-target-overlay--${targetMode}`}>
              {targetMode === 'heal' ? <Heart size={22} /> : <Crosshair size={24} />}
              <span>
                {targetMode === 'heal'
                  ? 'CURAR +1'
                  : targetMode === 'arrow'
                    ? 'TIRAR FLECHA'
                    : 'ALVO'}
              </span>
            </div>
          )}
        </div>
      </div>

      {!isDead && player.arrows > 0 && (
        <div
          className={`seat-arrows-strip ${player.arrows >= 2 ? 'seat-arrows-strip--danger' : ''}`}
          title={`${player.arrows} flecha(s) acumuladas com ${player.name}`}
        >
          {Array.from({ length: Math.min(player.arrows, 4) }, (_, i) => (
            <IndianArrowSvg key={i} className="seat-arrow-token-svg" />
          ))}
          <span className="seat-arrows-count">
            {player.arrows} {player.arrows === 1 ? 'FLECHA' : 'FLECHAS'}
          </span>
        </div>
      )}
    </div>
  );
};
