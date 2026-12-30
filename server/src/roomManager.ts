import { Server } from 'socket.io';
import { ChatMessage, LobbyPlayer, RoomSummary } from '../../shared/types';
import {
  InternalGameStateWithFx,
  PlayerSetup,
  confirmIntroReady,
  createGameState,
  finishRolling,
  resolvePendingAction,
  rollDice,
  sanitizeStateForPlayer,
  toggleKeepDie,
} from '../../shared/engine/gameEngine';
import {
  getActiveActorId,
  handleTurnTimeout,
  stepBotIfNeeded,
} from '../../shared/engine/botAi';
import { CHARACTERS } from '../../shared/engine/characters';
import { shuffleArray } from '../../shared/engine/deck';

interface ServerPlayer extends LobbyPlayer {
  socketId: string | null;
}

interface Room {
  code: string;
  hostId: string;
  players: ServerPlayer[];
  gameState: InternalGameStateWithFx | null;
  chatMessages: ChatMessage[];
  botTimer: NodeJS.Timeout | null;
  turnTimer: NodeJS.Timeout | null;
  introTimer: NodeJS.Timeout | null;
}

const BOT_NAMES = [
  'Clara',
  'Tiago',
  'Helena',
  'Rômulo',
  'Beatriz',
  'Joaquim',
  'Sebastião',
];

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export class RoomManager {
  private rooms = new Map<string, Room>();
  private socketToRoom = new Map<string, { code: string; playerId: string }>();
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  private toSummary(room: Room): RoomSummary {
    return {
      code: room.code,
      hostId: room.hostId,
      started: Boolean(room.gameState),
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        isHost: p.isHost,
        isBot: p.isBot,
        connected: p.connected,
      })),
    };
  }

  private broadcastRoom(room: Room) {
    const summary = this.toSummary(room);
    for (const p of room.players) {
      if (p.socketId && p.connected) {
        this.io.to(p.socketId).emit('room_update', summary);
      }
    }
  }

  private broadcastGameState(room: Room) {
    if (!room.gameState) return;
    for (const p of room.players) {
      if (p.socketId && p.connected) {
        const sanitized = sanitizeStateForPlayer(room.gameState, p.id);
        this.io.to(p.socketId).emit('game_state', sanitized);
      }
    }
  }

  private scheduleTurnTimeout(room: Room) {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = null;
    }
    if (
      !room.gameState ||
      room.gameState.winner ||
      room.gameState.awaitingIntroIds.length > 0 ||
      room.gameState.turnDurationMs <= 0
    ) {
      return;
    }

    const waitMs = Math.max(120, room.gameState.turnDeadlineAt - Date.now() + 80);
    room.turnTimer = setTimeout(() => {
      if (!room.gameState || room.gameState.winner) return;
      if (handleTurnTimeout(room.gameState)) {
        this.broadcastGameState(room);
        this.scheduleBotStep(room, 1100);
      }
      this.scheduleTurnTimeout(room);
    }, waitMs);
  }

  private scheduleBotStep(room: Room, delayMs = 1100) {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    this.scheduleTurnTimeout(room);
    if (
      !room.gameState ||
      room.gameState.winner ||
      room.gameState.awaitingIntroIds.length > 0
    ) {
      return;
    }

    const actorId = getActiveActorId(room.gameState);
    const actor = room.gameState.players.find((p) => p.id === actorId);
    if (!actor || !actor.isBot) return;

    room.botTimer = setTimeout(() => {
      if (!room.gameState || room.gameState.winner) return;
      const prevShotSeq = room.gameState.shotSeq;
      const acted = stepBotIfNeeded(room.gameState);
      if (acted) {
        const firedShot = room.gameState.shotSeq > prevShotSeq;
        this.broadcastGameState(room);
        this.scheduleBotStep(room, firedShot ? 1750 : 1100);
      }
    }, delayMs);
  }

  createRoom(socketId: string, playerName: string) {
    let code = generateCode();
    while (this.rooms.has(code)) code = generateCode();

    const playerId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const host: ServerPlayer = {
      id: playerId,
      socketId,
      name: playerName.trim().slice(0, 18) || 'Pistoleiro',
      isHost: true,
      isBot: false,
      connected: true,
    };

    const room: Room = {
      code,
      hostId: playerId,
      players: [host],
      gameState: null,
      chatMessages: [],
      botTimer: null,
      turnTimer: null,
      introTimer: null,
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId });
    this.broadcastRoom(room);
    return { ok: true, code, playerId, room: this.toSummary(room) };
  }

  joinRoom(socketId: string, codeInput: string, playerName: string) {
    const code = codeInput.trim().toUpperCase();
    const room = this.rooms.get(code);
    if (!room) return { ok: false, error: 'Sala não encontrada.' };
    if (room.gameState) return { ok: false, error: 'A partida já começou.' };
    if (room.players.length >= 8) {
      return { ok: false, error: 'Sala cheia (máximo 8 jogadores).' };
    }

    const playerId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const player: ServerPlayer = {
      id: playerId,
      socketId,
      name: playerName.trim().slice(0, 18) || `Pistoleiro ${room.players.length + 1}`,
      isHost: false,
      isBot: false,
      connected: true,
    };

    room.players.push(player);
    this.socketToRoom.set(socketId, { code, playerId });
    this.broadcastRoom(room);
    return { ok: true, code, playerId, room: this.toSummary(room) };
  }

  addBot(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Você não está em uma sala.' };
    const room = this.rooms.get(link.code);
    if (!room || room.hostId !== link.playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode adicionar bots.' };
    }
    if (room.gameState) return { ok: false, error: 'Partida já iniciada.' };
    if (room.players.length >= 8) return { ok: false, error: 'Máximo de 8 jogadores.' };

    const botIndex = room.players.filter((p) => p.isBot).length;
    const bot: ServerPlayer = {
      id: `bot-${Date.now()}-${botIndex}`,
      socketId: null,
      name: BOT_NAMES[botIndex % BOT_NAMES.length],
      isHost: false,
      isBot: true,
      connected: true,
    };
    room.players.push(bot);
    this.broadcastRoom(room);
    return { ok: true };
  }

  removeBot(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Você não está em uma sala.' };
    const room = this.rooms.get(link.code);
    if (!room || room.hostId !== link.playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode remover bots.' };
    }
    if (room.gameState) return { ok: false, error: 'Partida já iniciada.' };

    const lastBotIdx = [...room.players].reverse().findIndex((p) => p.isBot);
    if (lastBotIdx === -1) return { ok: false, error: 'Nenhum bot na sala.' };
    const realIdx = room.players.length - 1 - lastBotIdx;
    room.players.splice(realIdx, 1);
    this.broadcastRoom(room);
    return { ok: true };
  }

  startGame(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Você não está em uma sala.' };
    const room = this.rooms.get(link.code);
    if (!room || room.hostId !== link.playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode iniciar.' };
    }
    if (room.players.length < 3 || room.players.length > 8) {
      return { ok: false, error: 'São necessários de 3 a 8 jogadores.' };
    }

    const shuffledChars = shuffleArray(CHARACTERS);
    const setups: PlayerSetup[] = room.players.map((p, idx) => {
      const char = shuffledChars[idx % shuffledChars.length];
      return {
        id: p.id,
        name: p.name,
        characterId: char.id,
        characterName: char.name,
        characterTitle: char.title,
        characterAbility: char.ability,
        baseHp: char.baseHp,
        isBot: p.isBot,
        isLocal: false,
      };
    });

    room.gameState = createGameState(setups);
    if (room.introTimer) clearTimeout(room.introTimer);
    if (room.gameState.awaitingIntroIds.length > 0) {
      // Limite de segurança de 45s caso algum jogador online fique ausente na tela de leitura
      room.introTimer = setTimeout(() => {
        if (!room.gameState || room.gameState.awaitingIntroIds.length === 0) return;
        if (confirmIntroReady(room.gameState, '*')) {
          this.broadcastGameState(room);
          this.scheduleBotStep(room);
        }
      }, 45_000);
    }
    this.broadcastRoom(room);
    this.broadcastGameState(room);
    this.scheduleBotStep(room);
    return { ok: true };
  }

  handleConfirmIntro(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Sala não encontrada.' };
    const room = this.rooms.get(link.code);
    if (!room?.gameState) return { ok: false, error: 'Partida não iniciada.' };

    if (confirmIntroReady(room.gameState, link.playerId)) {
      if (room.gameState.awaitingIntroIds.length === 0 && room.introTimer) {
        clearTimeout(room.introTimer);
        room.introTimer = null;
      }
      this.broadcastGameState(room);
      this.scheduleBotStep(room);
    }
    return { ok: true };
  }

  handleRollDice(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Sala não encontrada.' };
    const room = this.rooms.get(link.code);
    if (!room?.gameState) return { ok: false, error: 'Partida não iniciada.' };

    const res = rollDice(room.gameState, link.playerId);
    if (!res.ok) return res;
    this.broadcastGameState(room);
    this.scheduleBotStep(room);
    return { ok: true };
  }

  handleToggleKeepDie(socketId: string, dieIndex: number) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Sala não encontrada.' };
    const room = this.rooms.get(link.code);
    if (!room?.gameState) return { ok: false, error: 'Partida não iniciada.' };

    const res = toggleKeepDie(room.gameState, link.playerId, dieIndex);
    if (!res.ok) return res;
    this.broadcastGameState(room);
    return { ok: true };
  }

  handleFinishRolling(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Sala não encontrada.' };
    const room = this.rooms.get(link.code);
    if (!room?.gameState) return { ok: false, error: 'Partida não iniciada.' };

    const res = finishRolling(room.gameState, link.playerId);
    if (!res.ok) return res;
    this.broadcastGameState(room);
    this.scheduleBotStep(room);
    return { ok: true };
  }

  handleResolveAction(
    socketId: string,
    payload: Parameters<typeof resolvePendingAction>[2]
  ) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return { ok: false, error: 'Sala não encontrada.' };
    const room = this.rooms.get(link.code);
    if (!room?.gameState) return { ok: false, error: 'Partida não iniciada.' };

    const res = resolvePendingAction(room.gameState, link.playerId, payload);
    if (!res.ok) return res;
    this.broadcastGameState(room);
    this.scheduleBotStep(room);
    return { ok: true };
  }

  handleSendChat(socketId: string, text: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return;
    const room = this.rooms.get(link.code);
    if (!room) return;
    const sender = room.players.find((p) => p.id === link.playerId);
    if (!sender) return;

    const clean = text.trim().slice(0, 140);
    if (!clean) return;

    const msg: ChatMessage = {
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: sender.name,
      text: clean,
      time: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    room.chatMessages = [...room.chatMessages, msg].slice(-60);

    for (const p of room.players) {
      if (p.socketId && p.connected) {
        this.io.to(p.socketId).emit('chat_message', msg);
      }
    }
  }

  leaveRoom(socketId: string) {
    this.handleDisconnect(socketId);
    return { ok: true };
  }

  handleDisconnect(socketId: string) {
    const link = this.socketToRoom.get(socketId);
    if (!link) return;
    this.socketToRoom.delete(socketId);

    const room = this.rooms.get(link.code);
    if (!room) return;

    if (!room.gameState) {
      room.players = room.players.filter((p) => p.id !== link.playerId);
      if (room.players.filter((p) => !p.isBot).length === 0) {
        if (room.botTimer) clearTimeout(room.botTimer);
        if (room.turnTimer) clearTimeout(room.turnTimer);
        if (room.introTimer) clearTimeout(room.introTimer);
        this.rooms.delete(room.code);
        return;
      }
      if (room.hostId === link.playerId) {
        const nextHost = room.players.find((p) => !p.isBot);
        if (nextHost) {
          nextHost.isHost = true;
          room.hostId = nextHost.id;
        }
      }
      this.broadcastRoom(room);
    } else {
      const player = room.players.find((p) => p.id === link.playerId);
      if (player) player.connected = false;
      if (room.gameState && confirmIntroReady(room.gameState, link.playerId)) {
        this.broadcastGameState(room);
        this.scheduleBotStep(room);
      }
      this.broadcastRoom(room);
    }
  }
}
