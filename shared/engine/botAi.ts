import { Role } from '../types';
import {
  InternalGameStateWithFx,
  InternalPlayer,
  finishRolling,
  getAlivePlayers,
  getPlayer,
  getValidTargetsForShotDie,
  logTurnTimeout,
  resolvePendingAction,
  rollDice,
  toggleKeepDie,
} from './gameEngine';

export function getActiveActorId(state: InternalGameStateWithFx): string | null {
  if (state.winner) return null;
  if (state.pendingResolution) {
    return state.pendingResolution.actorId;
  }
  return state.currentTurnPlayerId;
}

function chooseBestAttackTarget(
  state: InternalGameStateWithFx,
  bot: InternalPlayer,
  validIds: string[]
): string {
  const candidates = validIds
    .map((id) => getPlayer(state, id))
    .filter((p): p is InternalPlayer => Boolean(p && p.isAlive));

  if (candidates.length <= 1) return validIds[0];

  if (state.isThreePlayerMode && !state.threePlayerFreeForAll) {
    const huntMap: Record<Role, Role> = {
      assistente: 'renegado',
      renegado: 'fora_da_lei',
      fora_da_lei: 'assistente',
      xerife: 'fora_da_lei',
    };
    const prey = candidates.find((c) => c.role === huntMap[bot.role]);
    if (prey) return prey.id;
  }

  const sheriff = candidates.find((c) => c.role === 'xerife');
  const nonSheriffs = candidates.filter((c) => c.role !== 'xerife');

  if (bot.role === 'fora_da_lei') {
    if (sheriff) return sheriff.id;
  } else if (bot.role === 'assistente') {
    if (nonSheriffs.length > 0) {
      return nonSheriffs.sort((a, b) => a.hp - b.hp)[0].id;
    }
  } else if (bot.role === 'renegado') {
    const aliveCount = getAlivePlayers(state).length;
    if (aliveCount > 2 && nonSheriffs.length > 0) {
      return nonSheriffs.sort((a, b) => a.hp - b.hp)[0].id;
    }
    if (sheriff) return sheriff.id;
  }

  const pool = nonSheriffs.length > 0 ? nonSheriffs : candidates;
  return pool.sort((a, b) => a.hp - b.hp)[0].id;
}

function chooseBestHealTarget(
  state: InternalGameStateWithFx,
  bot: InternalPlayer,
  validIds: string[]
): string {
  const sheriff = state.players.find((p) => p.role === 'xerife' && p.isAlive);

  if (bot.role === 'assistente' && sheriff && validIds.includes(sheriff.id)) {
    if (sheriff.hp < sheriff.maxHp && (sheriff.hp <= 4 || bot.hp >= bot.maxHp)) {
      return sheriff.id;
    }
  }

  if (bot.hp < bot.maxHp && validIds.includes(bot.id)) {
    return bot.id;
  }

  if (bot.role === 'assistente' && sheriff && validIds.includes(sheriff.id)) {
    return sheriff.id;
  }

  return bot.id;
}

export function stepBotIfNeeded(state: InternalGameStateWithFx): boolean {
  if (state.winner || state.awaitingIntroIds.length > 0) return false;
  const actorId = getActiveActorId(state);
  if (!actorId) return false;
  const bot = getPlayer(state, actorId);
  if (!bot || !bot.isBot) return false;

  // 1. Se há resolução pendente para este bot
  if (state.pendingResolution) {
    const p = state.pendingResolution;

    if (p.kind === 'sid_heal' || p.kind === 'cerveja') {
      const targetId = chooseBestHealTarget(state, bot, p.validTargetIds);
      resolvePendingAction(state, bot.id, { targetId });
      return true;
    }

    if (p.kind === 'alvo1' || p.kind === 'alvo2') {
      const targetId = chooseBestAttackTarget(state, bot, p.validTargetIds);
      const useSlabDouble = p.canSlabDouble && bot.hp >= 5;
      resolvePendingAction(state, bot.id, { targetId, useSlabDouble });
      return true;
    }

    if (p.kind === 'kit_arrow') {
      const sheriff = state.players.find((pl) => pl.role === 'xerife' && pl.isAlive);
      let targetId = p.validTargetIds[0];
      if (p.validTargetIds.includes(bot.id)) {
        targetId = bot.id;
      } else if (
        bot.role === 'assistente' &&
        sheriff &&
        p.validTargetIds.includes(sheriff.id)
      ) {
        targetId = sheriff.id;
      }
      resolvePendingAction(state, bot.id, { targetId });
      return true;
    }

    if (p.kind === 'bart_choice') {
      const shouldTakeArrow = bot.hp <= 4 || bot.arrows <= 1;
      resolvePendingAction(state, bot.id, { bartTakeArrow: shouldTakeArrow });
      return true;
    }
  }

  // 2. Fase de rolagem / rerrolagem dos 5 dados
  if (state.phase === 'rolar' && state.currentTurnPlayerId === bot.id) {
    if (state.rollsUsed === 0) {
      rollDice(state, bot.id);
      return true;
    }

    const dynamites = state.dice.filter((d) => d.face === 'dinamite').length;
    const gatlings = state.dice.filter((d) => d.face === 'gatling').length;
    const sheriff = state.players.find((p) => p.role === 'xerife' && p.isAlive);

    // Se já tem 2 dinamites e não é João Carvão, é arriscado rerrolar a menos que só tenha flechas
    if (dynamites >= 2 && bot.characterId !== 'blackjack') {
      finishRolling(state, bot.id);
      return true;
    }

    // Decidir quais dados travar antes de rerrolar
    let wantsReroll = false;
    for (const d of state.dice) {
      if (d.lockedDynamite) continue;

      let shouldKeep = false;
      if (d.face === 'cerveja') {
        shouldKeep =
          bot.hp < bot.maxHp ||
          Boolean(bot.role === 'assistente' && sheriff && sheriff.hp < sheriff.maxHp);
      } else if (d.face === 'gatling') {
        shouldKeep = gatlings >= 2 || bot.characterId === 'willy' || bot.arrows >= 2;
      } else if (d.face === 'alvo1' || d.face === 'alvo2') {
        const targets = getValidTargetsForShotDie(state, bot, d.face);
        if (bot.role === 'assistente' && sheriff) {
          // Assistente evita manter dado que só acerta o Xerife
          shouldKeep = targets.some((id) => id !== sheriff.id);
        } else {
          shouldKeep = targets.length > 0;
        }
      } else if (d.face === 'flecha' || d.face === 'dinamite') {
        shouldKeep = false;
      }

      if (d.kept !== shouldKeep) {
        toggleKeepDie(state, bot.id, d.index);
      }
      if (!shouldKeep) wantsReroll = true;
    }

    if (wantsReroll && state.rollsUsed < state.maxRolls) {
      rollDice(state, bot.id);
      return true;
    }

    finishRolling(state, bot.id);
    return true;
  }

  return false;
}

/**
 * Executa automaticamente a jogada pendente caso o tempo do jogador responsável tenha se esgotado.
 */
export function handleTurnTimeout(state: InternalGameStateWithFx): boolean {
  if (state.winner || state.awaitingIntroIds.length > 0 || state.turnDurationMs <= 0) {
    return false;
  }
  if (Date.now() < state.turnDeadlineAt) return false;

  const expiredActorId = getActiveActorId(state);
  if (!expiredActorId) return false;
  const actor = getPlayer(state, expiredActorId);
  if (!actor || !actor.isAlive) return false;

  logTurnTimeout(state, actor.name);

  let guard = 0;
  while (
    !state.winner &&
    getActiveActorId(state) === expiredActorId &&
    guard < 14
  ) {
    guard += 1;

    if (state.pendingResolution && state.pendingResolution.actorId === expiredActorId) {
      const p = state.pendingResolution;
      if (p.kind === 'sid_heal' || p.kind === 'cerveja') {
        const targetId = chooseBestHealTarget(state, actor, p.validTargetIds);
        resolvePendingAction(state, actor.id, { targetId });
        continue;
      }
      if (p.kind === 'alvo1' || p.kind === 'alvo2') {
        const targetId = chooseBestAttackTarget(state, actor, p.validTargetIds);
        resolvePendingAction(state, actor.id, { targetId, useSlabDouble: false });
        continue;
      }
      if (p.kind === 'kit_arrow') {
        const targetId = p.validTargetIds.includes(actor.id)
          ? actor.id
          : p.validTargetIds[0];
        resolvePendingAction(state, actor.id, { targetId });
        continue;
      }
      if (p.kind === 'bart_choice') {
        const shouldTakeArrow = actor.hp <= 3 && state.arrowPile > 1;
        resolvePendingAction(state, actor.id, { bartTakeArrow: shouldTakeArrow });
        break;
      }
    }

    if (state.phase === 'rolar' && state.currentTurnPlayerId === expiredActorId) {
      if (state.rollsUsed === 0) {
        rollDice(state, actor.id);
      } else {
        finishRolling(state, actor.id);
      }
      continue;
    }

    break;
  }

  return true;
}
