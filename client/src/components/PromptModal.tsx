import React from 'react';
import {
  ArrowRight,
  Clock,
  Crown,
  Shield,
  Skull,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  GameWinner,
  PendingResolution,
  Player,
  ROLE_LABEL,
  Role,
} from '../../../shared/types';
import { GunslingerPortrait } from './GunslingerPortrait';
import { IdentityCardVisual, ROLE_GOAL } from './IdentityCardVisual';
import { BrassCartridgeSvg, BulletChitsRow } from './TabletopTokens';

interface PromptModalProps {
  pending: PendingResolution | null;
  winner: GameWinner | null;
  localPlayer: Player;
  players: Player[];
  arrowPile: number;
  turnSecondsLeft?: number;
  isAwaitingMyIntro?: boolean;
  isThreePlayerMode?: boolean;
  onConfirmIntro: () => void;
  onBartChoice: (takeArrow: boolean) => void;
  onRestart: () => void;
}

const THREE_PLAYER_GOAL: Record<Role, string> = {
  assistente: 'Modo 3 Jogadores: Elimine pessoalmente o Renegado!',
  renegado: 'Modo 3 Jogadores: Elimine pessoalmente o Fora da Lei!',
  fora_da_lei: 'Modo 3 Jogadores: Elimine pessoalmente o Assistente!',
  xerife: 'Elimine todos os Fora da Lei e Renegados',
};

export const PromptModal: React.FC<PromptModalProps> = ({
  pending,
  winner,
  localPlayer,
  players,
  arrowPile,
  turnSecondsLeft = 0,
  isAwaitingMyIntro = false,
  isThreePlayerMode = false,
  onConfirmIntro,
  onBartChoice,
  onRestart,
}) => {
  /* =====================================================================
     1. FINAL DA PARTIDA — DESTAQUE DOS NOMES DOS VENCEDORES + RESUMO
     ===================================================================== */
  if (winner) {
    const winningPlayers = players.filter((p) => winner.winnerIds.includes(p.id));
    const didLocalWin = winner.winnerIds.includes(localPlayer.id);
    const winnerNamesText =
      winningPlayers.length > 0
        ? winningPlayers.map((w) => w.name).join(', ')
        : 'Nenhum sobrevivente';

    return (
      <div className="modal-backdrop">
        <div className="western-modal western-modal--victory">
          <div
            className={`victory-outcome-ribbon ${
              didLocalWin ? 'victory-outcome-ribbon--win' : 'victory-outcome-ribbon--loss'
            }`}
          >
            {didLocalWin ? 'VOCÊ VENCEU A PARTIDA!' : 'FIM DO TIROTEIO'}
          </div>

          <div className="modal-icon modal-icon--gold">
            <Trophy size={30} />
          </div>

          <h2>{winner.title}</h2>
          <p className="modal-text">{winner.description}</p>

          {/* PÓDIO / DESTAQUE COM OS NOMES DOS VENCEDORES */}
          <div className="victory-winners-box">
            <div className="victory-winners-box__header">
              <Crown size={15} />
              <span>
                {winningPlayers.length <= 1
                  ? 'VENCEDOR DA PARTIDA'
                  : 'VENCEDORES DA PARTIDA'}
              </span>
            </div>

            <div className="victory-winners-names-line">{winnerNamesText}</div>

            {winningPlayers.length > 0 && (
              <div className="victory-winners-grid">
                {winningPlayers.map((wp) => {
                  const r: Role = wp.role === 'oculto' ? 'fora_da_lei' : wp.role;
                  return (
                    <div key={wp.id} className="victory-winner-card">
                      <div className="victory-winner-card__portrait">
                        <GunslingerPortrait
                          characterId={wp.characterId}
                          isDead={false}
                          variant="bust"
                        />
                      </div>
                      <div className="victory-winner-card__info">
                        <div className="victory-winner-card__top">
                          <strong className="victory-winner-card__name">
                            {wp.name}
                            {wp.isLocal ? ' (Você)' : ''}
                          </strong>
                          <span className={`seat-public-role seat-public-role--${r}`}>
                            {ROLE_LABEL[r].toUpperCase()}
                          </span>
                        </div>
                        <span className="victory-winner-card__char">
                          {wp.characterName} •{' '}
                          {wp.isAlive ? `Sobreviveu (${wp.hp}/${wp.maxHp})` : 'Venceu em equipe'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* LISTA COMPLETA DA MESA */}
          <div className="final-roles-section">
            <span className="final-roles-section__title">
              TODOS OS JOGADORES &amp; IDENTIDADES
            </span>
            <div className="final-roles-list">
              {players.map((p) => {
                const isWinner = winner.winnerIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`final-role-row ${isWinner ? 'final-role-row--winner' : ''}`}
                  >
                    <span className="final-role-row__player">
                      {isWinner ? (
                        <Crown size={14} className="winner-crown-icon" />
                      ) : !p.isAlive ? (
                        <Skull size={13} className="loser-skull-icon" />
                      ) : null}
                      <strong>{p.name}</strong>
                      <span className="final-role-row__char">({p.characterName})</span>
                    </span>
                    <div className="final-role-row__right">
                      {isWinner && <span className="winner-mini-tag">VENCEDOR</span>}
                      <span className="final-role-badge">
                        {p.role !== 'oculto' ? ROLE_LABEL[p.role] : '?'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="btn-western btn-western--primary btn-western--lg"
            onClick={onRestart}
          >
            Jogar Novamente
          </button>
        </div>
      </div>
    );
  }

  /* =====================================================================
     2. INÍCIO DA PARTIDA — CARTA DO PERSONAGEM SOBREPONDO PARA LEITURA
     ===================================================================== */
  if (isAwaitingMyIntro) {
    const roleKey: Role =
      localPlayer.role === 'oculto' ? 'fora_da_lei' : localPlayer.role;
    const goalText = isThreePlayerMode
      ? THREE_PLAYER_GOAL[roleKey]
      : ROLE_GOAL[roleKey];

    return (
      <div className="modal-backdrop modal-backdrop--intro">
        <div className="intro-deal-dialog">
          <div className="intro-deal-header">
            <span className="intro-deal-eyebrow">PREPARAÇÃO DO DUELO</span>
            <h2>Sua Carta de Personagem &amp; Função</h2>
            <p>
              Leia com atenção sua função secreta e a habilidade especial do seu
              pistoleiro antes de iniciar.
            </p>
          </div>

          <div className="intro-cards-stage">
            {/* Carta de Função Ampliada */}
            <div className="intro-role-col">
              <IdentityCardVisual role={localPlayer.role} size="lg" />
            </div>

            {/* Carta do Personagem Ampliada em Destaque */}
            <div className="intro-hero-card">
              <span className="western-corner western-corner--tl" aria-hidden="true" />
              <span className="western-corner western-corner--tr" aria-hidden="true" />
              <span className="western-corner western-corner--bl" aria-hidden="true" />
              <span className="western-corner western-corner--br" aria-hidden="true" />

              <div className="intro-hero-card__portrait">
                <GunslingerPortrait
                  characterId={localPlayer.characterId}
                  isDead={false}
                  variant="halfbody"
                />
              </div>

              <div className="intro-hero-card__body">
                <div className="hero-nameplate-bar intro-hero-card__nameplate">
                  <div className="hero-char-card__titles">
                    <span className="intro-hero-card__name">
                      {localPlayer.characterName}
                    </span>
                    <span className="intro-hero-card__sub">
                      {localPlayer.characterTitle}
                    </span>
                  </div>
                  <div
                    className="willy-maxhp-seal intro-hero-card__hpseal"
                    title={`Vida inicial: ${localPlayer.maxHp} balas`}
                  >
                    <span>{localPlayer.maxHp}</span>
                    <BrassCartridgeSvg className="willy-seal-bullet" />
                  </div>
                </div>

                {/* Faixa da Função e Objetivo */}
                <div className={`intro-role-plaque hero-role-banner--${roleKey}`}>
                  <div className="intro-role-plaque__top">
                    <span>SUA FUNÇÃO:</span>
                    <strong>{ROLE_LABEL[roleKey].toUpperCase()}</strong>
                    {roleKey === 'xerife' && (
                      <span className="intro-sheriff-bonus">+2 Balas de Xerife</span>
                    )}
                  </div>
                  <span className="intro-role-plaque__goal">{goalText}</span>
                </div>

                {/* Fichas de Vida Inicial */}
                <div className="intro-bullets-bar">
                  <span className="intro-bullets-bar__label">VIDA INICIAL:</span>
                  <BulletChitsRow
                    hp={localPlayer.hp}
                    maxHp={localPlayer.maxHp}
                    size={28}
                  />
                </div>

                {/* Habilidade Especial Ampliada para Leitura Confortável */}
                <div className="intro-ability-scroll">
                  <div className="hero-ability-box__label">
                    <Sparkles size={13} />
                    <span>HABILIDADE ESPECIAL</span>
                  </div>
                  <p>{localPlayer.characterAbility}</p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-western btn-western--primary intro-proceed-btn"
            onClick={onConfirmIntro}
          >
            <span>Li minha carta — Prosseguir</span>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    );
  }

  /* =====================================================================
     3. REAÇÃO DE BARTOLOMEU CASCA DURANTE A PARTIDA
     ===================================================================== */
  if (pending && pending.kind === 'bart_choice' && pending.actorId === localPlayer.id) {
    const attacker = pending.attackerId
      ? players.find((p) => p.id === pending.attackerId)
      : undefined;
    return (
      <div className="modal-backdrop">
        <div className="western-modal">
          <div className="modal-icon modal-icon--gold">
            <Shield size={28} />
          </div>
          <h2>Habilidade — Bartolomeu Casca</h2>
          {turnSecondsLeft > 0 && (
            <div className="modal-timer-pill">
              <Clock size={14} />
              <span>Tempo para decidir: {turnSecondsLeft}s</span>
            </div>
          )}
          <p className="modal-text">
            {attacker ? (
              <>
                <strong>{attacker.name}</strong> ({attacker.characterName}) atacou você com{' '}
                <strong>{pending.sourceLabel}</strong>!
              </>
            ) : (
              <>
                Você foi atingido por <strong>{pending.sourceLabel}</strong>!
              </>
            )}{' '}
            Deseja pegar <strong>1 Flecha</strong> (restam {arrowPile} na pilha) em vez de perder 1
            ponto de vida?
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-western btn-western--primary"
              onClick={() => onBartChoice(true)}
            >
              Pegar 1 Flecha (Evitar Dano)
            </button>
            <button
              type="button"
              className="btn-western btn-western--danger"
              onClick={() => onBartChoice(false)}
            >
              Perder 1 Bala de Vida
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
