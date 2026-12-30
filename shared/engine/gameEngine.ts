import {
  ArrowEvent,
  DieFace,
  DieSlot,
  GameWinner,
  LogEntry,
  PendingResolution,
  Player,
  ROLE_LABEL,
  Role,
  ShotEvent,
  TurnPhase,
} from '../types';
import { cryptoRandomInt, shuffleArray } from './deck';

export interface InternalPlayer extends Omit<Player, 'role'> {
  role: Role;
}

type QueuedTask =
  | { kind: 'sid_heal' }
  | { kind: 'alvo1' | 'alvo2'; dieIndex: number }
  | { kind: 'cerveja'; dieIndex: number }
  | { kind: 'kit_arrow'; dieIndex: number }
  | { kind: 'gatling_blast' }
  | { kind: 'gatling_hit'; targetId: string }
  | { kind: 'end_turn_cleanup' };

export const TURN_DURATION_MS = 30_000;
export const STEP_MIN_DURATION_MS = 22_000;
export const REACTION_DURATION_MS = 18_000;

export interface InternalGameState {
  players: InternalPlayer[];
  arrowPile: number;
  currentTurnPlayerId: string;
  phase: TurnPhase;
  dice: DieSlot[];
  rollsUsed: number;
  maxRolls: number;
  rollAnimId: number;
  turnDeadlineAt: number;
  turnDurationMs: number;
  timerSeq: number;
  awaitingIntroIds: string[];
  turnStartAliveIds: string[];
  slabUsedThisTurn: boolean;
  consumedBeerDice: number[];
  gatlingFiredThisTurn: boolean;
  gringoTriggeredTargets: string[];
  taskQueue: QueuedTask[];
  pendingResolution: PendingResolution | null;
  winner: GameWinner | null;
  logs: LogEntry[];
}

export interface SanitizedGameState {
  players: Player[];
  arrowPile: number;
  currentTurnPlayerId: string;
  phase: TurnPhase;
  dice: DieSlot[];
  rollsUsed: number;
  maxRolls: number;
  rollAnimId: number;
  turnDurationMs: number;
  turnRemainingMs: number;
  timerSeq: number;
  isAwaitingMyIntro: boolean;
  waitingIntroCount: number;
  pendingResolution: PendingResolution | null;
  lastShot: ShotEvent | null;
  shotSeq: number;
  lastArrow: ArrowEvent | null;
  arrowSeq: number;
  winner: GameWinner | null;
  logs: LogEntry[];
}

export interface InternalGameStateWithFx extends InternalGameState {
  lastShot: ShotEvent | null;
  shotSeq: number;
  lastArrow: ArrowEvent | null;
  arrowSeq: number;
}

export interface PlayerSetup {
  id: string;
  name: string;
  characterId: string;
  characterName: string;
  characterTitle: string;
  characterAbility: string;
  baseHp: number;
  isBot?: boolean;
  isLocal?: boolean;
}

const DIE_FACES: DieFace[] = ['flecha', 'dinamite', 'alvo1', 'alvo2', 'cerveja', 'gatling'];

const ROLE_DISTRIBUTIONS: Record<number, Role[]> = {
  3: ['xerife', 'renegado', 'fora_da_lei'],
  4: ['xerife', 'renegado', 'fora_da_lei', 'fora_da_lei'],
  5: ['xerife', 'renegado', 'fora_da_lei', 'fora_da_lei', 'assistente'],
  6: ['xerife', 'renegado', 'fora_da_lei', 'fora_da_lei', 'fora_da_lei', 'assistente'],
  7: [
    'xerife',
    'renegado',
    'fora_da_lei',
    'fora_da_lei',
    'fora_da_lei',
    'assistente',
    'assistente',
  ],
  8: [
    'xerife',
    'renegado',
    'renegado',
    'fora_da_lei',
    'fora_da_lei',
    'fora_da_lei',
    'assistente',
    'assistente',
  ],
};

function nowTime(): string {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function addLog(
  state: InternalGameStateWithFx,
  text: string,
  type: LogEntry['type'] = 'action'
) {
  state.logs = [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: nowTime(),
      text,
      type,
    },
    ...state.logs,
  ].slice(0, 90);
}

export function setActionTimer(
  state: InternalGameStateWithFx,
  durationMs = TURN_DURATION_MS
) {
  state.turnDurationMs = durationMs;
  state.turnDeadlineAt = durationMs > 0 ? Date.now() + durationMs : 0;
  state.timerSeq += 1;
}

function ensureMinActionTimer(
  state: InternalGameStateWithFx,
  minMs = STEP_MIN_DURATION_MS
) {
  if (state.winner) return;
  const rem = state.turnDeadlineAt - Date.now();
  if (rem < minMs) {
    setActionTimer(state, minMs);
  }
}

export function logTurnTimeout(state: InternalGameStateWithFx, actorName: string) {
  addLog(
    state,
    `⏱ Tempo esgotado para ${actorName}! Jogada efetuada automaticamente.`,
    'system'
  );
}

function randomDieFace(): DieFace {
  return DIE_FACES[cryptoRandomInt(DIE_FACES.length)];
}

export function getAlivePlayers(state: InternalGameStateWithFx): InternalPlayer[] {
  return state.players.filter((p) => p.isAlive);
}

export function getPlayer(
  state: InternalGameStateWithFx,
  id: string
): InternalPlayer | undefined {
  return state.players.find((p) => p.id === id);
}

/**
 * Distância em lugares entre jogadores vivos (não inclui eliminados).
 */
export function computePlayerDistance(
  players: Player[],
  fromId: string,
  toId: string
): number {
  if (fromId === toId) return 0;
  const alive = players.filter((p) => p.isAlive);
  const fromIdx = alive.findIndex((p) => p.id === fromId);
  const toIdx = alive.findIndex((p) => p.id === toId);
  if (fromIdx === -1 || toIdx === -1) return 99;
  const n = alive.length;
  const cw = (toIdx - fromIdx + n) % n;
  const ccw = (fromIdx - toIdx + n) % n;
  return Math.min(cw, ccw);
}

/**
 * Regra oficial: ao contar lugares, exclui apenas jogadores eliminados em turnos anteriores.
 */
function computeInternalDistance(
  state: InternalGameStateWithFx,
  fromId: string,
  toId: string
): number {
  if (fromId === toId) return 0;
  const ring =
    state.turnStartAliveIds.length > 0
      ? state.players.filter(
        (p) => state.turnStartAliveIds.includes(p.id) || p.isAlive
      )
      : getAlivePlayers(state);
  const fromIdx = ring.findIndex((p) => p.id === fromId);
  const toIdx = ring.findIndex((p) => p.id === toId);
  if (fromIdx === -1 || toIdx === -1) return 99;
  const n = ring.length;
  const cw = (toIdx - fromIdx + n) % n;
  const ccw = (fromIdx - toIdx + n) % n;
  return Math.min(cw, ccw);
}

export function createGameState(setups: PlayerSetup[]): InternalGameStateWithFx {
  if (setups.length < 3 || setups.length > 8) {
    throw new Error('Poeira & Chumbo suporta de 3 a 8 jogadores.');
  }

  const roles = shuffleArray(ROLE_DISTRIBUTIONS[setups.length]);

  const state: InternalGameStateWithFx = {
    players: setups.map((s, idx) => {
      const role = roles[idx];
      // Regra oficial: o Xerife SEMPRE joga com +2 balas adicionais e é o único revelado
      const maxHp = s.baseHp + (role === 'xerife' ? 2 : 0);
      return {
        id: s.id,
        name: s.name,
        characterId: s.characterId,
        characterName: s.characterName,
        characterTitle: s.characterTitle,
        characterAbility: s.characterAbility,
        role,
        hp: maxHp,
        maxHp,
        arrows: 0,
        isAlive: true,
        isBot: s.isBot,
        isLocal: s.isLocal,
        isTurn: false,
        seatIndex: idx,
      };
    }),
    arrowPile: 9,
    currentTurnPlayerId: '',
    phase: 'rolar',
    dice: Array.from({ length: 5 }, (_, i) => ({
      index: i,
      face: randomDieFace(),
      kept: false,
      lockedDynamite: false,
      justRolled: false,
    })),
    rollsUsed: 0,
    maxRolls: 3,
    rollAnimId: 0,
    turnDeadlineAt: Date.now() + TURN_DURATION_MS,
    turnDurationMs: TURN_DURATION_MS,
    timerSeq: 1,
    awaitingIntroIds: setups.filter((s) => !s.isBot).map((s) => s.id),
    turnStartAliveIds: setups.map((s) => s.id),
    slabUsedThisTurn: false,
    consumedBeerDice: [],
    gatlingFiredThisTurn: false,
    gringoTriggeredTargets: [],
    taskQueue: [],
    pendingResolution: null,
    lastShot: null,
    shotSeq: 0,
    lastArrow: null,
    arrowSeq: 0,
    winner: null,
    logs: [],
  };

  const sheriff = state.players.find((p) => p.role === 'xerife')!;

  addLog(
    state,
    `Partida iniciada com ${setups.length} jogadores! ${sheriff.name} revelou a estrela de Xerife (+2 balas). As demais funções permanecem em segredo!`,
    'system'
  );

  beginTurn(state, sheriff.id);
  if (state.awaitingIntroIds.length > 0) {
    setActionTimer(state, 0);
  }
  return state;
}

/**
 * Confirma que o jogador leu sua carta inicial e inicia o relógio quando todos estiverem prontos.
 */
export function confirmIntroReady(
  state: InternalGameStateWithFx,
  playerId: string
): boolean {
  if (state.awaitingIntroIds.length === 0) return false;
  if (playerId === '*') {
    state.awaitingIntroIds = [];
  } else {
    if (!state.awaitingIntroIds.includes(playerId)) return false;
    state.awaitingIntroIds = state.awaitingIntroIds.filter((id) => id !== playerId);
  }
  if (state.awaitingIntroIds.length === 0 && !state.winner) {
    setActionTimer(state, TURN_DURATION_MS);
  }
  return true;
}

function getNextAlivePlayer(
  state: InternalGameStateWithFx,
  fromPlayerId: string
): InternalPlayer {
  const n = state.players.length;
  const startIdx = state.players.findIndex((p) => p.id === fromPlayerId);
  for (let offset = 1; offset <= n; offset++) {
    const candidate = state.players[(startIdx + offset) % n];
    if (candidate.isAlive) return candidate;
  }
  return state.players[Math.max(0, startIdx)];
}

function checkGameEnd(
  state: InternalGameStateWithFx,
  _recentEliminations: Array<{ victim: InternalPlayer; killerId: string | null }>
) {
  if (state.winner) return;
  const alive = getAlivePlayers(state);

  // Regras oficiais de vitória com Xerife obrigatório e identidades secretas
  const sheriff = state.players.find((p) => p.role === 'xerife')!;
  if (!sheriff.isAlive) {
    if (alive.length === 1 && alive[0].role === 'renegado') {
      const ren = alive[0];
      state.winner = {
        team: 'renegado',
        winnerIds: [ren.id],
        title: 'Vitória do Renegado!',
        description: `${ren.name} sobreviveu sozinho após a queda do Xerife!`,
      };
      finishGame(state);
      return;
    }

    const outlaws = state.players.filter((p) => p.role === 'fora_da_lei').map((p) => p.id);
    state.winner = {
      team: 'fora_da_lei',
      winnerIds: outlaws,
      title: 'Vitória dos Fora da Lei!',
      description: 'O Xerife foi eliminado! Os Fora da Lei dominaram a cidade.',
    };
    finishGame(state);
    return;
  }

  const enemiesAlive = alive.some(
    (p) => p.role === 'fora_da_lei' || p.role === 'renegado'
  );
  if (!enemiesAlive) {
    const lawIds = state.players
      .filter((p) => p.role === 'xerife' || p.role === 'assistente')
      .map((p) => p.id);
    state.winner = {
      team: 'xerife_assistentes',
      winnerIds: lawIds,
      title: 'Vitória do Xerife e Assistentes!',
      description: 'Todos os Fora da Lei e Renegados foram eliminados!',
    };
    finishGame(state);
  }
}

function finishGame(state: InternalGameStateWithFx) {
  state.phase = 'fim';
  state.pendingResolution = null;
  state.taskQueue = [];
  setActionTimer(state, 0);
  if (state.winner) {
    addLog(state, `🏆 ${state.winner.title} ${state.winner.description}`, 'system');
  }
}

function processDeathIfDead(
  state: InternalGameStateWithFx,
  victim: InternalPlayer,
  killerId: string | null,
  eliminationsOut: Array<{ victim: InternalPlayer; killerId: string | null }>
) {
  if (victim.hp > 0 || !victim.isAlive) return;
  victim.hp = 0;
  victim.isAlive = false;
  victim.isTurn = false;
  if (victim.arrows > 0) {
    state.arrowPile += victim.arrows;
    victim.arrows = 0;
  }
  eliminationsOut.push({ victim, killerId });
  addLog(
    state,
    `💀 ${victim.name} foi eliminado! Identidade revelada: ${ROLE_LABEL[victim.role]}.`,
    'damage'
  );
}

function triggerSamVultureIfAny(
  state: InternalGameStateWithFx,
  eliminatedCount: number,
  eliminatedIds: Set<string>
) {
  if (eliminatedCount <= 0) return;
  for (const p of state.players) {
    if (p.isAlive && p.characterId === 'sam' && !eliminatedIds.has(p.id)) {
      const gain = 2 * eliminatedCount;
      const before = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + gain);
      if (p.hp > before) {
        addLog(
          state,
          `🦅 ${p.name} (Abutre Sam) recuperou +${p.hp - before} vida(s) com a eliminação!`,
          'heal'
        );
      }
    }
  }
}

/**
 * Entrega 1 flecha ao jogador e dispara Ataque Indígena imediatamente se for a última da pilha.
 */
function giveArrowToPlayer(state: InternalGameStateWithFx, target: InternalPlayer): boolean {
  if (state.winner || !target.isAlive) return false;

  state.arrowPile -= 1;
  target.arrows += 1;
  addLog(
    state,
    `🏹 ${target.name} pegou 1 flecha (${target.arrows} com ele • ${state.arrowPile} na pilha).`,
    'action'
  );

  if (state.arrowPile <= 0) {
    addLog(
      state,
      '🔥 ATAQUE INDÍGENA! A última flecha foi pega — cada jogador perde 1 vida por flecha!',
      'damage'
    );

    const eliminations: Array<{ victim: InternalPlayer; killerId: string | null }> = [];
    for (const p of getAlivePlayers(state)) {
      if (p.arrows > 0) {
        const dmg = p.characterId === 'jourdonnais' ? 1 : p.arrows;
        p.hp = Math.max(0, p.hp - dmg);
        addLog(
          state,
          `🏹 ${p.name} perdeu ${dmg} vida(s) no Ataque Indígena${p.characterId === 'jourdonnais' && p.arrows > 1 ? ' (Jordão Couraça!)' : ''
          }.`,
          'damage'
        );
      }
    }

    // Todos devolvem todas as flechas para a pilha central (volta a 9)
    for (const p of state.players) {
      p.arrows = 0;
    }
    state.arrowPile = 9;

    // Verificar eliminações simultâneas
    for (const p of state.players) {
      if (p.isAlive && p.hp <= 0) {
        processDeathIfDead(state, p, null, eliminations);
      }
    }

    if (eliminations.length > 0) {
      triggerSamVultureIfAny(
        state,
        eliminations.length,
        new Set(eliminations.map((e) => e.victim.id))
      );
      checkGameEnd(state, eliminations);
    }
    return true;
  }
  return false;
}

function recordArrowEvent(
  state: InternalGameStateWithFx,
  target: InternalPlayer,
  count: number,
  triggeredIndianAttack: boolean,
  source: ArrowEvent['source']
) {
  state.arrowSeq += 1;
  state.lastArrow = {
    id: state.arrowSeq,
    targetId: target.id,
    targetName: target.name,
    count,
    totalHeld: target.arrows,
    pileLeft: state.arrowPile,
    triggeredIndianAttack,
    source,
  };
}

/**
 * Aplica dano direto (Alvo 1/2, Gatling ou Dinamite) com habilidades passivas (Pedro Ramirez, El Gringo, Abutre Sam).
 */
function applyDirectDamage(
  state: InternalGameStateWithFx,
  target: InternalPlayer,
  amount: number,
  attackerId: string | null,
  reason: string,
  isCombatDamage: boolean
) {
  if (state.winner || !target.isAlive || amount <= 0) return;

  target.hp = Math.max(0, target.hp - amount);
  const attacker = attackerId ? getPlayer(state, attackerId) : undefined;
  if (attacker && attacker.id !== target.id) {
    addLog(
      state,
      `💥 ${attacker.name} atacou ${target.name}: -${amount} vida(s) (${reason}).`,
      'damage'
    );
  } else {
    addLog(state, `💥 ${target.name} perdeu ${amount} vida(s) (${reason}).`, 'damage');
  }

  // Pedro Ramiro: para cada ponto de vida perdido, descarta 1 de suas flechas
  if (target.hp > 0 && target.characterId === 'pedro' && target.arrows > 0) {
    const returned = Math.min(target.arrows, amount);
    target.arrows -= returned;
    state.arrowPile += returned;
    addLog(
      state,
      `🏹 ${target.name} (Pedro Ramiro) descartou ${returned} flecha(s) ao sofrer dano.`,
      'action'
    );
  }

  const eliminations: Array<{ victim: InternalPlayer; killerId: string | null }> = [];
  if (target.hp <= 0) {
    processDeathIfDead(state, target, attackerId, eliminations);
    triggerSamVultureIfAny(state, 1, new Set([target.id]));
    checkGameEnd(state, eliminations);
    if (state.winner) return;
  }

  // El Forasteiro (El Gringo): quando um jogador fizer você perder 1+ vida, o atacante pega 1 flecha
  if (
    isCombatDamage &&
    target.characterId === 'gringo' &&
    attackerId &&
    attackerId !== target.id &&
    !state.gringoTriggeredTargets.includes(target.id)
  ) {
    const attacker = getPlayer(state, attackerId);
    if (attacker && attacker.isAlive) {
      state.gringoTriggeredTargets.push(target.id);
      addLog(
        state,
        `🐍 Habilidade de ${target.name} (El Forasteiro): ${attacker.name} deve pegar 1 flecha!`,
        'action'
      );
      const triggered = giveArrowToPlayer(state, attacker);
      recordArrowEvent(state, attacker, 1, triggered, 'forasteiro');
    }
  }
}

function beginTurn(state: InternalGameStateWithFx, playerId: string) {
  if (state.winner) return;
  const player = getPlayer(state, playerId);
  if (!player || !player.isAlive) {
    const next = getNextAlivePlayer(state, playerId);
    beginTurn(state, next.id);
    return;
  }

  for (const p of state.players) {
    p.isTurn = p.id === player.id;
  }
  state.currentTurnPlayerId = player.id;
  state.turnStartAliveIds = getAlivePlayers(state).map((p) => p.id);
  state.rollsUsed = 0;
  state.maxRolls = player.characterId === 'duke' ? 4 : 3;
  state.slabUsedThisTurn = false;
  state.consumedBeerDice = [];
  state.gatlingFiredThisTurn = false;
  state.gringoTriggeredTargets = [];
  state.taskQueue = [];
  state.pendingResolution = null;
  state.dice = Array.from({ length: 5 }, (_, i) => ({
    index: i,
    face: state.dice[i]?.face ?? 'alvo1',
    kept: false,
    lockedDynamite: false,
    justRolled: false,
  }));

  addLog(state, `🎲 Turno de ${player.name} (${player.characterName}).`, 'system');
  setActionTimer(state, TURN_DURATION_MS);

  // Dr. Sid: no início do seu turno, escolha 1 jogador para ganhar +1 vida (se alguém estiver ferido)
  if (player.characterId === 'sid') {
    const injured = getAlivePlayers(state).filter((p) => p.hp < p.maxHp);
    if (injured.length > 0) {
      state.phase = 'resolver';
      state.pendingResolution = {
        kind: 'sid_heal',
        actorId: player.id,
        validTargetIds: getAlivePlayers(state).map((p) => p.id),
      };
      return;
    }
  }

  state.phase = 'rolar';
}

export function toggleKeepDie(
  state: InternalGameStateWithFx,
  playerId: string,
  dieIndex: number
): { ok: boolean; error?: string } {
  if (state.winner || state.phase !== 'rolar') {
    return { ok: false, error: 'Não está na fase de rolagem.' };
  }
  if (state.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Não é o seu turno.' };
  }
  if (state.rollsUsed === 0) {
    return { ok: false, error: 'Faça a primeira rolagem dos 5 dados primeiro!' };
  }
  const player = getPlayer(state, playerId)!;
  const die = state.dice[dieIndex];
  if (!die) return { ok: false, error: 'Dado inválido.' };
  if (
    die.lockedDynamite ||
    (die.face === 'dinamite' && player.characterId !== 'blackjack')
  ) {
    return {
      ok: false,
      error: 'O dado de Dinamite fica travado e não pode ser rerrolado!',
    };
  }

  die.kept = !die.kept;
  return { ok: true };
}

export function rollDice(
  state: InternalGameStateWithFx,
  playerId: string
): { ok: boolean; error?: string } {
  if (state.winner || state.phase !== 'rolar') {
    return { ok: false, error: 'Não é possível rolar agora.' };
  }
  if (state.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Não é o seu turno.' };
  }
  if (state.rollsUsed >= state.maxRolls) {
    return { ok: false, error: 'Você já usou todas as rerrolagens.' };
  }

  const player = getPlayer(state, playerId)!;
  const isFirstRoll = state.rollsUsed === 0;

  if (!isFirstRoll && player.characterId !== 'blackjack') {
    for (const d of state.dice) {
      if (d.face === 'dinamite') {
        d.lockedDynamite = true;
        d.kept = true;
      }
    }
  }

  const indicesToRoll = isFirstRoll
    ? [0, 1, 2, 3, 4]
    : state.dice
      .filter(
        (d) =>
          !d.kept &&
          !d.lockedDynamite &&
          !(d.face === 'dinamite' && player.characterId !== 'blackjack')
      )
      .map((d) => d.index);

  if (indicesToRoll.length === 0) {
    return {
      ok: false,
      error: 'Destrave pelo menos 1 dado para rerrolar ou clique em Resolver Dados.',
    };
  }

  state.rollsUsed += 1;
  state.rollAnimId += 1;

  for (const d of state.dice) {
    if (indicesToRoll.includes(d.index)) {
      d.face = randomDieFace();
      d.justRolled = true;
      if (d.face === 'dinamite') {
        // Toda Dinamite entra TRAVADA/MANTIDA ao cair (nunca cai em "Rerrolar" automático).
        // Apenas João Carvão pode clicar manualmente para destravar se tiver menos de 3.
        d.lockedDynamite = player.characterId !== 'blackjack';
        d.kept = true;
      } else {
        d.lockedDynamite = false;
      }
    } else {
      d.justRolled = false;
    }
  }

  const faceIcons: Record<DieFace, string> = {
    flecha: '🏹Flecha',
    dinamite: '🧨Dinamite',
    alvo1: '🎯(1)',
    alvo2: '🎯(2)',
    cerveja: '🍺Cerveja',
    gatling: '🔵Gatling',
  };
  addLog(
    state,
    `${player.name} (${state.rollsUsed}ª rolagem): ${state.dice
      .map((d) => faceIcons[d.face])
      .join(' • ')}`,
    'action'
  );

  // 1. Resolver IMEDIATAMENTE cada Flecha rolada agora
  const newArrows = state.dice.filter((d) => d.justRolled && d.face === 'flecha').length;
  if (newArrows > 0) {
    let triggeredAttack = false;
    for (let i = 0; i < newArrows; i++) {
      if (giveArrowToPlayer(state, player)) {
        triggeredAttack = true;
      }
      if (state.winner) {
        recordArrowEvent(state, player, newArrows, triggeredAttack, 'dado');
        return { ok: true };
      }
      if (!player.isAlive) {
        recordArrowEvent(state, player, newArrows, triggeredAttack, 'dado');
        const next = getNextAlivePlayer(state, player.id);
        beginTurn(state, next.id);
        return { ok: true };
      }
    }
    recordArrowEvent(state, player, newArrows, triggeredAttack, 'dado');
  }

  // 2. Verificar 3 ou mais Dinamites
  const totalDynamites = state.dice.filter((d) => d.face === 'dinamite').length;
  if (totalDynamites >= 3) {
    for (const d of state.dice) {
      if (d.face === 'dinamite') {
        d.lockedDynamite = true;
        d.kept = true;
      }
    }
    addLog(
      state,
      `🧨 BOOM! ${player.name} acumulou ${totalDynamites} Dinamites! Perde 1 vida e encerra as rerrolagens!`,
      'damage'
    );
    applyDirectDamage(state, player, 1, null, '3+ Dinamites', false);
    if (state.winner) return { ok: true };
    if (!player.isAlive) {
      const next = getNextAlivePlayer(state, player.id);
      beginTurn(state, next.id);
      return { ok: true };
    }
    startResolutionPhase(state);
    return { ok: true };
  }

  // Se esgotou todas as rolagens (3, ou 4 com Duque Sortudo), vai resolver automaticamente
  if (state.rollsUsed >= state.maxRolls) {
    startResolutionPhase(state);
  } else {
    ensureMinActionTimer(state, STEP_MIN_DURATION_MS);
  }

  return { ok: true };
}

export function finishRolling(
  state: InternalGameStateWithFx,
  playerId: string
): { ok: boolean; error?: string } {
  if (state.winner || state.phase !== 'rolar') {
    return { ok: false, error: 'Não está na fase de rolagem.' };
  }
  if (state.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Não é o seu turno.' };
  }
  if (state.rollsUsed === 0) {
    return { ok: false, error: 'Você deve rolar os 5 dados pelo menos uma vez!' };
  }
  startResolutionPhase(state);
  return { ok: true };
}

export function getValidTargetsForShotDie(
  state: InternalGameStateWithFx,
  actor: InternalPlayer,
  face: 'alvo1' | 'alvo2'
): string[] {
  const alive = getAlivePlayers(state);
  const others = alive.filter((p) => p.id !== actor.id);
  if (others.length === 0) return [];

  const ringSize =
    state.turnStartAliveIds.length > 0 ? state.turnStartAliveIds.length : alive.length;

  // Regra oficial: com apenas 2 ou 3 jogadores restantes na contagem da rodada, Alvo (2) é tratado como Alvo (1)
  const effectiveFace: 'alvo1' | 'alvo2' =
    ringSize <= 3 && face === 'alvo2' ? 'alvo1' : face;

  const allowedDistances = new Set<number>();
  if (actor.characterId === 'calamidade') {
    allowedDistances.add(1);
    if (ringSize > 3) allowedDistances.add(2);
  } else if (actor.characterId === 'rose') {
    if (effectiveFace === 'alvo1') {
      allowedDistances.add(1);
      allowedDistances.add(2);
    } else {
      allowedDistances.add(2);
      allowedDistances.add(3);
    }
  } else {
    allowedDistances.add(effectiveFace === 'alvo1' ? 1 : 2);
  }

  const matched = others.filter((t) =>
    allowedDistances.has(computeInternalDistance(state, actor.id, t.id))
  );

  // Caso Rose/4p não tenha distância 3 exata, mas haja distância 2 etc.
  return matched.map((p) => p.id);
}

function startResolutionPhase(state: InternalGameStateWithFx) {
  if (state.winner) return;
  const actor = getPlayer(state, state.currentTurnPlayerId)!;
  if (!actor.isAlive) {
    const next = getNextAlivePlayer(state, actor.id);
    beginTurn(state, next.id);
    return;
  }

  const queue: QueuedTask[] = [];

  // 3A. Alvo "1"
  for (const d of state.dice) {
    if (d.face === 'alvo1') queue.push({ kind: 'alvo1', dieIndex: d.index });
  }
  // 3B. Alvo "2"
  for (const d of state.dice) {
    if (d.face === 'alvo2') queue.push({ kind: 'alvo2', dieIndex: d.index });
  }
  // 4. Cerveja
  for (const d of state.dice) {
    if (d.face === 'cerveja') queue.push({ kind: 'cerveja', dieIndex: d.index });
  }
  // 5A. Metralhadora Gatling (3+, ou 2+ com Bento the Kid): causa 1 dano nos outros e descarta todas as próprias flechas
  const gatlingCount = state.dice.filter((d) => d.face === 'gatling').length;
  const threshold = actor.characterId === 'willy' ? 2 : 3;
  if (gatlingCount >= threshold) {
    queue.push({ kind: 'gatling_blast' });
  }
  // 5B. Kit Carlson: além de zerar suas próprias flechas se ativou 3+ Gatlings, descarta 1 flecha de qualquer jogador por dado Gatling
  if (actor.characterId === 'kit') {
    for (const d of state.dice) {
      if (d.face === 'gatling') queue.push({ kind: 'kit_arrow', dieIndex: d.index });
    }
  }

  queue.push({ kind: 'end_turn_cleanup' });
  state.taskQueue = queue;
  advanceResolutionQueue(state);
}

function advanceResolutionQueue(state: InternalGameStateWithFx) {
  if (state.winner) return;
  const actor = getPlayer(state, state.currentTurnPlayerId);
  if (!actor || !actor.isAlive) {
    const next = getNextAlivePlayer(state, state.currentTurnPlayerId);
    beginTurn(state, next.id);
    return;
  }

  while (state.taskQueue.length > 0) {
    if (state.winner) return;
    const task = state.taskQueue.shift()!;

    if (task.kind === 'alvo1' || task.kind === 'alvo2') {
      const validIds = getValidTargetsForShotDie(state, actor, task.kind);
      if (validIds.length === 0) continue;

      const availableBeers = state.dice.filter(
        (d) => d.face === 'cerveja' && !state.consumedBeerDice.includes(d.index)
      );
      const canSlabDouble =
        actor.characterId === 'slab' &&
        !state.slabUsedThisTurn &&
        availableBeers.length > 0;

      state.phase = 'resolver';
      state.pendingResolution = {
        kind: task.kind,
        actorId: actor.id,
        dieIndex: task.dieIndex,
        validTargetIds: validIds,
        canSlabDouble,
      };
      ensureMinActionTimer(state, STEP_MIN_DURATION_MS);
      return;
    }

    if (task.kind === 'cerveja') {
      if (state.consumedBeerDice.includes(task.dieIndex)) continue;
      const aliveIds = getAlivePlayers(state).map((p) => p.id);
      if (aliveIds.length === 0) continue;

      state.phase = 'resolver';
      state.pendingResolution = {
        kind: 'cerveja',
        actorId: actor.id,
        dieIndex: task.dieIndex,
        validTargetIds: aliveIds,
      };
      ensureMinActionTimer(state, STEP_MIN_DURATION_MS);
      return;
    }

    if (task.kind === 'kit_arrow') {
      const withArrows = getAlivePlayers(state)
        .filter((p) => p.arrows > 0)
        .map((p) => p.id);
      if (withArrows.length === 0) continue;

      state.phase = 'resolver';
      state.pendingResolution = {
        kind: 'kit_arrow',
        actorId: actor.id,
        dieIndex: task.dieIndex,
        validTargetIds: withArrows,
      };
      ensureMinActionTimer(state, STEP_MIN_DURATION_MS);
      return;
    }

    if (task.kind === 'gatling_blast') {
      if (state.gatlingFiredThisTurn) continue;
      state.gatlingFiredThisTurn = true;

      if (actor.arrows > 0) {
        state.arrowPile += actor.arrows;
        addLog(
          state,
          `🔵 METRALHADORA GATLING! ${actor.name} descartou todas as suas ${actor.arrows} flecha(s) e abriu fogo!`,
          'action'
        );
        actor.arrows = 0;
      } else {
        addLog(
          state,
          `🔵 METRALHADORA GATLING! ${actor.name} disparou contra toda a mesa!`,
          'action'
        );
      }

      state.shotSeq += 1;
      state.lastShot = {
        id: state.shotSeq,
        fromId: actor.id,
        fromName: actor.name,
        fromCharacterName: actor.characterName,
        toId: actor.id,
        toName: 'Toda a mesa',
        damage: 1,
        weaponLabel: 'Metralhadora Gatling',
        isGatling: true,
      };

      const targets = getAlivePlayers(state).filter((p) => p.id !== actor.id);
      const hitTasks: QueuedTask[] = [];
      for (const t of targets) {
        if (t.characterId === 'paul') {
          addLog(
            state,
            `🛡 ${t.name} (Paulo Trincheira) é imune à Metralhadora Gatling!`,
            'system'
          );
          continue;
        }
        hitTasks.push({ kind: 'gatling_hit', targetId: t.id });
      }
      state.taskQueue.unshift(...hitTasks);
      continue;
    }

    if (task.kind === 'gatling_hit') {
      const target = getPlayer(state, task.targetId);
      if (!target || !target.isAlive) continue;

      // Bartolomeu Casca pode pegar 1 flecha em vez de perder 1 vida (se não for a última da pilha!)
      if (target.characterId === 'bart' && state.arrowPile > 1) {
        state.phase = 'reacao';
        state.pendingResolution = {
          kind: 'bart_choice',
          actorId: target.id,
          attackerId: actor.id,
          sourceLabel: 'Metralhadora Gatling',
        };
        setActionTimer(state, REACTION_DURATION_MS);
        return;
      }

      applyDirectDamage(state, target, 1, actor.id, 'Metralhadora Gatling', true);
      if (state.winner) return;
      if (!actor.isAlive) {
        const next = getNextAlivePlayer(state, actor.id);
        beginTurn(state, next.id);
        return;
      }
      continue;
    }

    if (task.kind === 'end_turn_cleanup') {
      // Suzana Lafayette: se não rolou nenhum (1) ou (2), ganha +2 pontos de vida no fim do turno
      if (actor.isAlive && actor.characterId === 'suzy') {
        const hasAim = state.dice.some(
          (d) => d.face === 'alvo1' || d.face === 'alvo2'
        );
        if (!hasAim && actor.hp < actor.maxHp) {
          const before = actor.hp;
          actor.hp = Math.min(actor.maxHp, actor.hp + 2);
          addLog(
            state,
            `🌹 ${actor.name} (Suzana Lafayette) não rolou alvos e recuperou +${actor.hp - before
            } vida(s)!`,
            'heal'
          );
        }
      }

      state.pendingResolution = null;
      const next = getNextAlivePlayer(state, actor.id);
      beginTurn(state, next.id);
      return;
    }
  }
}

export function resolvePendingAction(
  state: InternalGameStateWithFx,
  playerId: string,
  payload: {
    targetId?: string;
    useSlabDouble?: boolean;
    bartTakeArrow?: boolean;
    skip?: boolean;
  }
): { ok: boolean; error?: string } {
  const pending = state.pendingResolution;
  if (state.winner || !pending) {
    return { ok: false, error: 'Nenhuma resolução pendente.' };
  }
  if (pending.actorId !== playerId) {
    return { ok: false, error: 'Aguarde o jogador responsável decidir.' };
  }

  // Opção de não querer usar o dado / habilidade atual
  if (payload.skip && pending.kind !== 'bart_choice') {
    const actor = getPlayer(state, playerId);
    const kindLabels: Record<Exclude<PendingResolution['kind'], 'bart_choice'>, string> = {
      sid_heal: 'cura do Dr. Sid',
      alvo1: 'dado Alvo (1)',
      alvo2: 'dado Alvo (2)',
      cerveja: 'dado Cerveja',
      kit_arrow: 'descarte de flecha (Caçador Carlson)',
    };
    addLog(
      state,
      `⏭ ${actor?.name ?? 'Jogador'} escolheu não usar o ${kindLabels[pending.kind]}.`,
      'system'
    );
    state.pendingResolution = null;
    if (pending.kind === 'sid_heal') {
      state.phase = 'rolar';
      setActionTimer(state, TURN_DURATION_MS);
    } else {
      advanceResolutionQueue(state);
    }
    return { ok: true };
  }

  if (pending.kind === 'sid_heal') {
    const target = payload.targetId ? getPlayer(state, payload.targetId) : undefined;
    if (!target || !target.isAlive) return { ok: false, error: 'Alvo inválido.' };
    if (target.hp < target.maxHp) {
      target.hp += 1;
      addLog(
        state,
        `💊 ${getPlayer(state, playerId)?.name} (Dr. Sid) curou +1 vida em ${target.name}.`,
        'heal'
      );
    }
    state.pendingResolution = null;
    state.phase = 'rolar';
    setActionTimer(state, TURN_DURATION_MS);
    return { ok: true };
  }

  if (pending.kind === 'alvo1' || pending.kind === 'alvo2') {
    if (!payload.targetId || !pending.validTargetIds.includes(payload.targetId)) {
      return { ok: false, error: 'Escolha um alvo destacado válido.' };
    }
    const actor = getPlayer(state, playerId)!;
    const target = getPlayer(state, payload.targetId)!;

    let dmg = 1;
    if (payload.useSlabDouble && pending.canSlabDouble) {
      const beerDie = state.dice.find(
        (d) => d.face === 'cerveja' && !state.consumedBeerDice.includes(d.index)
      );
      if (beerDie) {
        state.slabUsedThisTurn = true;
        state.consumedBeerDice.push(beerDie.index);
        dmg = 2;
        addLog(
          state,
          `💀 ${actor.name} (Ceifador Slab) gastou 1 Cerveja para dobrar o disparo em ${target.name}!`,
          'action'
        );
      }
    }

    const label =
      dmg === 2
        ? `${pending.kind === 'alvo1' ? 'Alvo (1)' : 'Alvo (2)'} Duplo`
        : pending.kind === 'alvo1'
          ? 'Alvo (1)'
          : 'Alvo (2)';

    state.shotSeq += 1;
    state.lastShot = {
      id: state.shotSeq,
      fromId: actor.id,
      fromName: actor.name,
      fromCharacterName: actor.characterName,
      toId: target.id,
      toName: target.name,
      damage: dmg,
      weaponLabel: label,
    };

    state.pendingResolution = null;

    // Se o alvo é Bartolomeu Casca e há >1 flecha na pilha, ele pode absorver 1 de dano pegando 1 flecha
    if (target.characterId === 'bart' && state.arrowPile > 1) {
      if (dmg === 2) {
        // Sofre 1 ponto e pode escolher sobre o outro 1 ponto (ou se ainda >1 flecha)
        applyDirectDamage(state, target, 1, actor.id, label, true);
        if (state.winner || !target.isAlive) {
          advanceResolutionQueue(state);
          return { ok: true };
        }
      }
      if (state.arrowPile > 1) {
        state.phase = 'reacao';
        state.pendingResolution = {
          kind: 'bart_choice',
          actorId: target.id,
          attackerId: actor.id,
          sourceLabel: label,
        };
        setActionTimer(state, REACTION_DURATION_MS);
        return { ok: true };
      }
    }

    applyDirectDamage(state, target, dmg, actor.id, label, true);
    if (!state.winner) {
      advanceResolutionQueue(state);
    }
    return { ok: true };
  }

  if (pending.kind === 'cerveja') {
    if (!payload.targetId || !pending.validTargetIds.includes(payload.targetId)) {
      return { ok: false, error: 'Escolha um jogador vivo para receber a Cerveja.' };
    }
    const actor = getPlayer(state, playerId)!;
    const target = getPlayer(state, payload.targetId)!;

    const healAmount =
      actor.characterId === 'jesse' && target.id === actor.id && actor.hp <= 4 ? 2 : 1;
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + healAmount);
    const gained = target.hp - before;

    if (gained > 0) {
      addLog(
        state,
        `🍺 ${actor.name} deu Cerveja para ${target.id === actor.id ? 'si mesmo' : target.name
        } (+${gained} vida).`,
        'heal'
      );
    } else {
      addLog(
        state,
        `🍺 ${actor.name} deu Cerveja para ${target.name} (já estava com vida máxima).`,
        'system'
      );
    }

    state.pendingResolution = null;
    advanceResolutionQueue(state);
    return { ok: true };
  }

  if (pending.kind === 'kit_arrow') {
    if (!payload.targetId || !pending.validTargetIds.includes(payload.targetId)) {
      return { ok: false, error: 'Escolha um jogador com flecha.' };
    }
    const actor = getPlayer(state, playerId)!;
    const target = getPlayer(state, payload.targetId)!;
    if (target.arrows > 0) {
      target.arrows -= 1;
      state.arrowPile += 1;
      addLog(
        state,
        `🏹 ${actor.name} (Caçador Carlson) descartou 1 flecha de ${target.name}.`,
        'action'
      );
    }
    state.pendingResolution = null;
    advanceResolutionQueue(state);
    return { ok: true };
  }

  if (pending.kind === 'bart_choice') {
    const bart = getPlayer(state, playerId)!;
    state.pendingResolution = null;

    if (payload.bartTakeArrow && state.arrowPile > 1) {
      addLog(
        state,
        `🛡 ${bart.name} (Bartolomeu Casca) preferiu pegar 1 flecha em vez de perder 1 vida!`,
        'action'
      );
      const triggered = giveArrowToPlayer(state, bart);
      recordArrowEvent(state, bart, 1, triggered, 'bartolomeu');
    } else {
      applyDirectDamage(
        state,
        bart,
        1,
        pending.attackerId,
        pending.sourceLabel,
        true
      );
    }

    if (!state.winner) {
      advanceResolutionQueue(state);
    }
    return { ok: true };
  }

  return { ok: false, error: 'Ação desconhecida.' };
}

export function sanitizeStateForPlayer(
  state: InternalGameStateWithFx,
  viewerId: string
): SanitizedGameState {
  const isGameOver = Boolean(state.winner);
  return {
    players: state.players.map((p) => {
      // SIGILO ESTRITO: somente o próprio jogador vê sua função secreta.
      // Para os demais, apenas o Xerife (sempre público) ou jogadores já eliminados / fim de jogo têm a função revelada!
      const revealRole =
        p.id === viewerId ||
        p.role === 'xerife' ||
        !p.isAlive ||
        isGameOver;
      return {
        id: p.id,
        name: p.name,
        characterId: p.characterId,
        characterName: p.characterName,
        characterTitle: p.characterTitle,
        characterAbility: p.characterAbility,
        role: revealRole ? p.role : 'oculto',
        hp: p.hp,
        maxHp: p.maxHp,
        arrows: p.arrows,
        isAlive: p.isAlive,
        isBot: p.isBot,
        isLocal: p.id === viewerId,
        isTurn: p.isTurn,
        seatIndex: p.seatIndex,
      };
    }),
    arrowPile: state.arrowPile,
    currentTurnPlayerId: state.currentTurnPlayerId,
    phase: state.phase,
    dice: state.dice.map((d) => ({ ...d })),
    rollsUsed: state.rollsUsed,
    maxRolls: state.maxRolls,
    rollAnimId: state.rollAnimId,
    turnDurationMs: state.turnDurationMs,
    turnRemainingMs:
      state.turnDurationMs > 0 && !isGameOver && state.awaitingIntroIds.length === 0
        ? Math.max(0, state.turnDeadlineAt - Date.now())
        : 0,
    timerSeq: state.timerSeq,
    isAwaitingMyIntro: !isGameOver && state.awaitingIntroIds.includes(viewerId),
    waitingIntroCount: isGameOver ? 0 : state.awaitingIntroIds.length,
    pendingResolution: state.pendingResolution,
    lastShot: state.lastShot,
    shotSeq: state.shotSeq,
    lastArrow: state.lastArrow,
    arrowSeq: state.arrowSeq,
    winner: state.winner,
    logs: state.logs,
  };
}
