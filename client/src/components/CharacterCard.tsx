import React, { useEffect, useRef, useState } from 'react';
import { Clock, Crosshair, Dices, EyeOff, Heart, Sparkles } from 'lucide-react';
import { Player, ROLE_LABEL, Role } from '../../../shared/types';
import { GunslingerPortrait } from './GunslingerPortrait';
import { IdentityCardVisual, ROLE_GOAL } from './IdentityCardVisual';
import { BrassCartridgeSvg, BulletChitsRow, IndianArrowSvg } from './TabletopTokens';

interface CharacterCardProps {
  player: Player;
  hideRole: boolean;
  isMyTurn: boolean;
  isMyAction: boolean;
  turnSecondsLeft: number;
  turnProgressPct: number;
  recentAttackerName?: string | null;
  selfTargetMode: 'none' | 'heal' | 'arrow';
  onSelectSelf: () => void;
  onToggleRole: () => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  player,
  hideRole,
  isMyTurn,
  isMyAction,
  turnSecondsLeft,
  turnProgressPct,
  recentAttackerName,
  selfTargetMode,
  onSelectSelf,
  onToggleRole,
}) => {
  const isClickableSelf = selfTargetMode !== 'none';
  const roleKey: Role = player.role === 'oculto' ? 'fora_da_lei' : player.role;
  const hpPercent = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));

  const prevHp = useRef(player.hp);
  const prevArrows = useRef(player.arrows);
  const prevPlayerId = useRef(player.id);
  const [floatTag, setFloatTag] = useState<{ text: string; kind: 'dmg' | 'heal' } | null>(null);
  const [arrowFloat, setArrowFloat] = useState<{ text: string; gained: boolean } | null>(null);

  useEffect(() => {
    if (prevPlayerId.current !== player.id) {
      prevPlayerId.current = player.id;
      prevHp.current = player.hp;
      prevArrows.current = player.arrows;
      setFloatTag(null);
      setArrowFloat(null);
      return;
    }
    const diff = player.hp - prevHp.current;
    prevHp.current = player.hp;
    if (diff < 0) {
      setFloatTag({ text: `${diff}`, kind: 'dmg' });
      const t = setTimeout(() => setFloatTag(null), 1650);
      return () => clearTimeout(t);
    }
    if (diff > 0) {
      setFloatTag({ text: `+${diff}`, kind: 'heal' });
      const t = setTimeout(() => setFloatTag(null), 1450);
      return () => clearTimeout(t);
    }
  }, [player.hp, player.id]);

  useEffect(() => {
    const diff = player.arrows - prevArrows.current;
    prevArrows.current = player.arrows;
    if (diff > 0) {
      setArrowFloat({
        text: `+${diff} ${diff === 1 ? 'FLECHA!' : 'FLECHAS!'}`,
        gained: true,
      });
      const t = setTimeout(() => setArrowFloat(null), 2050);
      return () => clearTimeout(t);
    }
    if (diff < 0 && player.arrows >= 0) {
      setArrowFloat({
        text: player.arrows === 0 ? 'FLECHAS ZERADAS' : `${diff} FLECHA`,
        gained: false,
      });
      const t = setTimeout(() => setArrowFloat(null), 1600);
      return () => clearTimeout(t);
    }
  }, [player.arrows]);

  const isBeingHit = Boolean(recentAttackerName) || floatTag?.kind === 'dmg';
  const showTurnGlow = isMyTurn || isMyAction;
  const timerUrgency =
    turnSecondsLeft <= 5 ? 'is-urgent' : turnSecondsLeft <= 10 ? 'is-warn' : '';

  return (
    <div className="corner-cards-cluster">
      {/* Carta de Função (Identidade) grande, nítida e colorida */}
      <IdentityCardVisual
        role={player.role}
        faceDown={hideRole}
        size="lg"
        onClick={onToggleRole}
      />

      {/* Carta Horizontal Colecionável do Personagem */}
      <div
        onClick={() => {
          if (isClickableSelf) onSelectSelf();
        }}
        role={isClickableSelf ? 'button' : undefined}
        tabIndex={isClickableSelf ? 0 : undefined}
        className={[
          'hero-char-card',
          showTurnGlow ? 'hero-char-card--turn' : '',
          isBeingHit ? 'hero-char-card--hit' : '',
          arrowFloat?.gained ? 'hero-char-card--arrow-hit' : '',
          isClickableSelf ? 'hero-char-card--self-target' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Cantoneiras de latão */}
        <span className="western-corner western-corner--tl" aria-hidden="true" />
        <span className="western-corner western-corner--tr" aria-hidden="true" />
        <span className="western-corner western-corner--bl" aria-hidden="true" />
        <span className="western-corner western-corner--br" aria-hidden="true" />

        {/* Etiqueta flutuante de SUA VEZ (+ cronômetro) ou SOB ATAQUE */}
        {recentAttackerName ? (
          <div className="hero-floating-badge hero-floating-badge--attacked">
            <Crosshair size={13} />
            <span>ATACADO POR {recentAttackerName.toUpperCase()}!</span>
          </div>
        ) : showTurnGlow ? (
          <div className={`hero-floating-badge hero-floating-badge--turn ${timerUrgency}`}>
            <Dices size={13} />
            <span>{isMyTurn ? 'SUA VEZ DE JOGAR!' : 'SUA REAÇÃO!'}</span>
            {turnSecondsLeft > 0 && (
              <span className={`beacon-seconds ${timerUrgency}`}>
                <Clock size={11} />
                {turnSecondsLeft}s
              </span>
            )}
          </div>
        ) : null}

        {/* Dano / Cura flutuante bem visível na sua carta */}
        {floatTag && (
          <div className={`hero-float-chip hero-float-chip--${floatTag.kind}`}>
            <span>{floatTag.text}</span>
            <BrassCartridgeSvg className="float-bullet-svg" />
          </div>
        )}

        {/* Alerta Flutuante Super Explícito quando VOCÊ recebe ou descarta Flechas */}
        {arrowFloat && (
          <div
            className={`hero-arrow-float ${
              arrowFloat.gained ? 'hero-arrow-float--gain' : 'hero-arrow-float--drop'
            }`}
          >
            <IndianArrowSvg className="float-arrow-svg" />
            <span>{arrowFloat.text}</span>
          </div>
        )}

        {/* Retrato ilustrado exclusivo com âncora para o rastro de tiro */}
        <div className="hero-char-card__portrait" data-player-anchor={player.id}>
          <GunslingerPortrait
            characterId={player.characterId}
            isDead={!player.isAlive}
            variant="halfbody"
          />
        </div>

        {/* Coluna de informações estruturada */}
        <div className="hero-char-card__body">
          {/* Placa entalhada de madeira e latão com Nome + Capacidade de Balas */}
          <div className="hero-nameplate-bar">
            <div className="hero-char-card__titles">
              <span className="hero-char-card__name">{player.characterName}</span>
              <span className="hero-char-card__sub">{player.characterTitle}</span>
            </div>
            <div className="willy-maxhp-seal" title={`Vida máxima: ${player.maxHp} balas`}>
              <span>{player.maxHp}</span>
              <BrassCartridgeSvg className="willy-seal-bullet" />
            </div>
          </div>

          {/* Faixa de Função Visível em Destaque (com objetivo claro!) */}
          <button
            type="button"
            className={`hero-role-banner ${
              hideRole ? 'hero-role-banner--hidden' : `hero-role-banner--${roleKey}`
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleRole();
            }}
            title="Clique para ocultar ou mostrar sua função"
          >
            {hideRole ? (
              <>
                <EyeOff size={13} />
                <span>Função Oculta (clique para revelar)</span>
              </>
            ) : (
              <>
                <strong>{ROLE_LABEL[roleKey].toUpperCase()}</strong>
                <span className="hero-role-banner__sep">•</span>
                <span>{ROLE_GOAL[roleKey]}</span>
              </>
            )}
          </button>

          {/* Barra de Vida Segmentada + Fichas de Bala + Flechas */}
          <div className="hero-vitals-strip">
            <div className="hero-hp-bar-track" title={`${player.hp} de ${player.maxHp} vidas`}>
              <div
                className={`hero-hp-bar-fill ${hpPercent <= 35 ? 'is-low' : ''}`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
            <div className="hero-tokens-row">
              <BulletChitsRow hp={player.hp} maxHp={player.maxHp} size={27} />
              <div
                className={[
                  'willy-arrows-box',
                  player.arrows === 0
                    ? 'willy-arrows-box--zero'
                    : player.arrows >= 2
                      ? 'willy-arrows-box--danger'
                      : 'willy-arrows-box--active',
                ].join(' ')}
                title={
                  player.arrows > 0
                    ? `ATENÇÃO: Você está com ${player.arrows} flecha(s)! Quando a última flecha da pilha acabar, você perderá ${player.arrows} vida(s).`
                    : 'Nenhuma flecha acumulada com você.'
                }
              >
                <IndianArrowSvg className="willy-arrow-svg" />
                <strong>
                  {player.arrows === 0
                    ? '0 Flechas'
                    : `${player.arrows} ${player.arrows === 1 ? 'FLECHA' : 'FLECHAS'}`}
                </strong>
              </div>
            </div>
          </div>

          {/* Quadro Pergaminho da Habilidade Especial */}
          <div className="hero-ability-box">
            <div className="hero-ability-box__label">
              <Sparkles size={11} />
              <span>HABILIDADE DO PERSONAGEM</span>
            </div>
            <p>{player.characterAbility}</p>
          </div>

          {isClickableSelf && (
            <div className="self-target-cta">
              <Heart size={13} />
              <span>
                {selfTargetMode === 'heal'
                  ? 'Clique aqui para curar VOCÊ MESMO (+1 bala)'
                  : 'Clique aqui para descartar SUA flecha'}
              </span>
            </div>
          )}
        </div>

        {/* Barra regressiva de tempo na base do seu cartão quando é sua vez */}
        {showTurnGlow && turnSecondsLeft > 0 && (
          <div className="card-bottom-timer">
            <div
              className={`card-bottom-timer__fill ${timerUrgency}`}
              style={{ width: `${turnProgressPct}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
