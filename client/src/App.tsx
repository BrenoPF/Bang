import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  ArrowLeft,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ArrowEvent, ChatMessage, Player, RoomSummary, ShotEvent } from '../../shared/types';
import {
  InternalGameStateWithFx,
  PlayerSetup,
  SanitizedGameState,
  computePlayerDistance,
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
import {
  playArrowSound,
  playCardSound,
  playDiceThrowRustle,
  playDieKeepSound,
  playEliminationSound,
  playHealSound,
  playShotSound,
  playTimerTickSound,
  playVictorySound,
  setSoundMuted,
} from './utils/soundFx';
import { ActionVfxEvent } from './components/ActionVfxOverlay';
import { CharacterCard } from './components/CharacterCard';
import { CombatTracerOverlay } from './components/CombatTracerOverlay';
import { DiceSummaryCard } from './components/DiceSummaryCard';
import { Lobby } from './components/Lobby';
import { OvalTable } from './components/OvalTable';
import { PromptModal } from './components/PromptModal';
import { RulesModal } from './components/RulesModal';
import { SidePanel } from './components/SidePanel';

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001');
const BOT_NAMES = [
  'Você',
  'Clara',
  'Tiago',
  'Helena',
  'Rômulo',
  'Beatriz',
  'Joaquim',
  'Sebastião',
];

function buildNewOfflineGame(count: number): InternalGameStateWithFx {
  const chars = shuffleArray(CHARACTERS);
  const setups: PlayerSetup[] = BOT_NAMES.slice(0, count).map((name, idx) => {
    const ch = chars[idx % chars.length];
    return {
      id: `p${idx + 1}`,
      name,
      characterId: ch.id,
      characterName: ch.name,
      characterTitle: ch.title,
      characterAbility: ch.ability,
      baseHp: ch.baseHp,
      isBot: idx > 0,
      isLocal: idx === 0,
    };
  });
  return createGameState(setups);
}

export const App: React.FC = () => {
  const [mode, setMode] = useState<'lobby' | 'offline' | 'online'>('lobby');

  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<RoomSummary | null>(null);
  const [myOnlineId, setMyOnlineId] = useState<string | null>(null);
  const [lobbyError, setLobbyError] = useState<string | null>(null);

  const [playerCount, setPlayerCount] = useState<number>(5);
  const engineRef = useRef<InternalGameStateWithFx>(buildNewOfflineGame(5));
  const [view, setView] = useState<SanitizedGameState>(() =>
    sanitizeStateForPlayer(engineRef.current, 'p1')
  );

  const [hideRole, setHideRole] = useState<boolean>(false);
  const [slabDouble, setSlabDouble] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [soundMuted, setMutedState] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [vfx, setVfx] = useState<ActionVfxEvent | null>(null);
  const [activeShot, setActiveShot] = useState<ShotEvent | null>(null);
  const [activeArrow, setActiveArrow] = useState<ArrowEvent | null>(null);
  const [recoil, setRecoil] = useState(false);

  const lastLogIdRef = useRef<string | null>(null);
  const lastRollAnimRef = useRef<number>(0);
  const lastShotSeqRef = useRef<number>(0);
  const lastArrowSeqRef = useRef<number>(0);
  const lastTurnIdRef = useRef<string>('');
  const shotCooldownUntilRef = useRef<number>(0);
  const timerSyncRef = useRef<{
    baseRemainingMs: number;
    durationMs: number;
    syncedAt: number;
  }>({
    baseRemainingMs: 30_000,
    durationMs: 30_000,
    syncedAt: Date.now(),
  });
  const lastTickSecondRef = useRef<number>(-1);
  const [liveRemainingMs, setLiveRemainingMs] = useState<number>(30_000);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  // Sincroniza o cronômetro local sempre que chega novo estado (imune a diferença de relógio cliente/servidor)
  useEffect(() => {
    timerSyncRef.current = {
      baseRemainingMs: view.turnRemainingMs,
      durationMs: view.turnDurationMs,
      syncedAt: Date.now(),
    };
    setLiveRemainingMs(view.turnRemainingMs);
    lastTickSecondRef.current = -1;
  }, [view.timerSeq, view.turnRemainingMs, view.turnDurationMs]);

  // Voo explícito de Flecha + som de arco/flecha sincronizado após o dado bater no feltro
  useEffect(() => {
    if (mode === 'lobby') return;
    if (view.lastArrow && view.arrowSeq > lastArrowSeqRef.current) {
      lastArrowSeqRef.current = view.arrowSeq;
      const ev = view.lastArrow;
      const launchDelay = ev.source === 'dado' ? 460 : 0;

      const tStart = setTimeout(() => {
        setActiveArrow(ev);
        playArrowSound();
      }, launchDelay);

      const tClear = setTimeout(() => {
        setActiveArrow((curr) => (curr?.id === ev.id ? null : curr));
      }, launchDelay + 2250);

      return () => {
        clearTimeout(tStart);
        clearTimeout(tClear);
      };
    }
  }, [view.lastArrow, view.arrowSeq, mode]);
  // Rastros nítidos de ataque em tela cheia + som garantido de disparo
  useEffect(() => {
    if (mode === 'lobby') return;
    if (view.lastShot && view.shotSeq > lastShotSeqRef.current) {
      lastShotSeqRef.current = view.shotSeq;
      shotCooldownUntilRef.current = Date.now() + 1750;
      setActiveShot(view.lastShot);
      playShotSound();
      setRecoil(true);
      const tRecoil = setTimeout(() => setRecoil(false), 380);
      const tShot = setTimeout(() => {
        setActiveShot((curr) => (curr?.id === view.lastShot?.id ? null : curr));
      }, 2150);
      return () => {
        clearTimeout(tRecoil);
        clearTimeout(tShot);
      };
    }
  }, [view.lastShot, view.shotSeq, mode]);

  // Sons e VFX de eventos especiais (varrendo todos os logs novos desde o último visto)
  useEffect(() => {
    if (mode === 'lobby') return;
    let didRollNow = false;
    if (view.rollAnimId > lastRollAnimRef.current) {
      lastRollAnimRef.current = view.rollAnimId;
      didRollNow = true;
      const rolledCount =
        view.rollsUsed <= 1
          ? view.dice.length
          : Math.max(1, view.dice.filter((d) => d.justRolled).length);
      playDiceThrowRustle(rolledCount);
    }
    if (view.winner) {
      playVictorySound();
      return;
    }

    const prevIdx = lastLogIdRef.current
      ? view.logs.findIndex((l) => l.id === lastLogIdRef.current)
      : 1;
    const newLogs =
      prevIdx === -1 ? view.logs.slice(0, 4) : view.logs.slice(0, prevIdx);
    if (view.logs[0]) {
      lastLogIdRef.current = view.logs[0].id;
    }
    if (newLogs.length === 0) return;

    const indianLog = newLogs.find((l) => l.text.includes('ATAQUE INDÍGENA'));
    const boomLog = newLogs.find((l) => l.text.includes('BOOM!'));
    const koLog = newLogs.find((l) => l.text.includes('foi eliminado'));
    const healLog = newLogs.find((l) => l.type === 'heal');

    if (koLog) {
      playEliminationSound();
      setVfx({
        id: koLog.id,
        kind: 'ko',
        title: 'ELIMINADO!',
        subtitle: koLog.text,
      });
      setRecoil(true);
    } else if (indianLog) {
      playShotSound();
      setVfx({
        id: indianLog.id,
        kind: 'duel',
        title: 'ATAQUE INDÍGENA!',
        subtitle: 'Cada jogador perde 1 vida por flecha!',
      });
      setRecoil(true);
    } else if (boomLog) {
      playShotSound();
      setVfx({
        id: boomLog.id,
        kind: 'shot',
        title: '3× DINAMITE!',
        subtitle: boomLog.text,
      });
      setRecoil(true);
    } else if (healLog) {
      playHealSound();
    } else if (!didRollNow && !newLogs.some((l) => l.type === 'damage')) {
      playCardSound();
    }

    const t1 = setTimeout(() => setVfx(null), 1450);
    const t2 = setTimeout(() => setRecoil(false), 360);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [view.logs, view.winner, view.rollAnimId, mode]);

  // Conexão Socket.IO
  useEffect(() => {
    const socket = io(SERVER_URL, { autoConnect: true });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('room_update', (summary: RoomSummary) => setRoom(summary));
    socket.on('game_state', (serverView: SanitizedGameState) => {
      setView(serverView);
      setMode('online');
      setSlabDouble(false);
    });
    socket.on('chat_message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // IA dos Bots no modo offline (respeita pausa de leitura após disparos!)
  useEffect(() => {
    if (mode !== 'offline') return;
    const timer = setInterval(() => {
      if (Date.now() < shotCooldownUntilRef.current) return;
      const state = engineRef.current;
      const actorId = getActiveActorId(state);
      const actor = state.players.find((p) => p.id === actorId);
      if (actor && actor.isBot && !state.winner) {
        if (stepBotIfNeeded(state)) {
          setView(sanitizeStateForPlayer(state, 'p1'));
        }
      }
    }, 540);
    return () => clearInterval(timer);
  }, [mode]);

  // Pausa regular entre ações normais dos bots (rolagens) para acompanhar a mesa com calma
  useEffect(() => {
    if (mode === 'offline') {
      shotCooldownUntilRef.current = Math.max(
        shotCooldownUntilRef.current,
        Date.now() + 1060
      );
    }
  }, [view.rollAnimId, view.currentTurnPlayerId, mode]);

  const restartOfflineGame = (count = playerCount) => {
    engineRef.current = buildNewOfflineGame(count);
    lastShotSeqRef.current = 0;
    lastArrowSeqRef.current = 0;
    lastRollAnimRef.current = 0;
    lastLogIdRef.current = null;
    setActiveShot(null);
    setActiveArrow(null);
    setSlabDouble(false);
    setFeedback(null);
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  // Handlers do Lobby
  const handleCreateRoom = (playerName: string) => {
    setLobbyError(null);
    socketRef.current?.emit(
      'create_room',
      { playerName },
      (res: { ok: boolean; playerId?: string; error?: string }) => {
        if (!res.ok) {
          setLobbyError(res.error ?? 'Erro ao criar sala.');
          return;
        }
        setMyOnlineId(res.playerId ?? null);
      }
    );
  };

  const handleJoinRoom = (code: string, playerName: string) => {
    setLobbyError(null);
    socketRef.current?.emit(
      'join_room',
      { code, playerName },
      (res: { ok: boolean; playerId?: string; error?: string }) => {
        if (!res.ok) {
          setLobbyError(res.error ?? 'Erro ao entrar na sala.');
          return;
        }
        setMyOnlineId(res.playerId ?? null);
      }
    );
  };

  const handleAddBot = () => {
    socketRef.current?.emit('add_bot', {}, (res: { ok: boolean; error?: string }) => {
      if (!res?.ok) setLobbyError(res?.error ?? 'Erro ao adicionar bot.');
    });
  };

  const handleRemoveBot = () => {
    socketRef.current?.emit('remove_bot', {}, (res: { ok: boolean; error?: string }) => {
      if (!res?.ok) setLobbyError(res?.error ?? 'Erro ao remover bot.');
    });
  };

  const handleStartOnlineGame = () => {
    setLobbyError(null);
    setMessages([]);
    socketRef.current?.emit('start_game', {}, (res: { ok: boolean; error?: string }) => {
      if (!res?.ok) setLobbyError(res?.error ?? 'Erro ao iniciar partida.');
    });
  };

  const { localPlayer, opponents } = useMemo(() => {
    const localIdx = Math.max(
      0,
      view.players.findIndex((p) => p.isLocal)
    );
    const ordered = [...view.players.slice(localIdx), ...view.players.slice(0, localIdx)];
    return {
      localPlayer: ordered[0],
      opponents: ordered.slice(1),
    };
  }, [view.players]);

  const turnPlayer = view.players.find((p) => p.id === view.currentTurnPlayerId);
  const activeActorId = view.pendingResolution
    ? view.pendingResolution.actorId
    : view.currentTurnPlayerId;
  const isMyTurn = view.currentTurnPlayerId === localPlayer.id && !view.winner;
  const isMyAction = activeActorId === localPlayer.id && !view.winner;

  // Relógio regressivo em tempo real (200ms) + execução automática ao esgotar tempo no modo offline
  useEffect(() => {
    if (mode === 'lobby' || view.winner || view.turnDurationMs <= 0) return;

    const interval = setInterval(() => {
      const { baseRemainingMs, syncedAt } = timerSyncRef.current;
      const rem = Math.max(0, baseRemainingMs - (Date.now() - syncedAt));
      setLiveRemainingMs(rem);

      const sec = Math.ceil(rem / 1000);
      if (isMyAction && sec >= 1 && sec <= 5 && sec !== lastTickSecondRef.current) {
        lastTickSecondRef.current = sec;
        playTimerTickSound(sec <= 3);
      }

      if (mode === 'offline' && rem <= 0 && !engineRef.current.winner) {
        if (handleTurnTimeout(engineRef.current)) {
          setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
          showToast('Tempo esgotado! Jogada realizada automaticamente.');
        }
      }
    }, 180);

    return () => clearInterval(interval);
  }, [mode, view.winner, view.turnDurationMs, isMyAction]);

  const turnSecondsLeft =
    view.winner || view.turnDurationMs <= 0 ? 0 : Math.ceil(liveRemainingMs / 1000);
  const turnProgressPct =
    view.winner || view.turnDurationMs <= 0
      ? 0
      : Math.max(0, Math.min(100, (liveRemainingMs / view.turnDurationMs) * 100));

  // Notificação clara quando chega a SUA VEZ (após fechar a carta inicial)
  useEffect(() => {
    if (mode === 'lobby' || view.winner || view.isAwaitingMyIntro) return;
    if (view.currentTurnPlayerId !== lastTurnIdRef.current) {
      const prev = lastTurnIdRef.current;
      lastTurnIdRef.current = view.currentTurnPlayerId;
      if (prev && view.currentTurnPlayerId === localPlayer.id) {
        showToast('SUA VEZ! Lance os 5 dados no centro da mesa.');
      }
    }
  }, [view.currentTurnPlayerId, localPlayer.id, mode, view.winner, view.isAwaitingMyIntro]);

  const recentAttackerName = useMemo(() => {
    if (!activeShot) return null;
    const hitsMe =
      activeShot.toId === localPlayer.id ||
      Boolean(
        activeShot.isGatling &&
          activeShot.fromId !== localPlayer.id &&
          localPlayer.isAlive &&
          localPlayer.characterId !== 'paul'
      );
    return hitsMe ? activeShot.fromName : null;
  }, [activeShot, localPlayer.id, localPlayer.isAlive, localPlayer.characterId]);

  const distances = useMemo(() => {
    const map: Record<string, number> = {};
    for (const opp of opponents) {
      map[opp.id] = opp.isAlive
        ? computePlayerDistance(view.players, localPlayer.id, opp.id)
        : 99;
    }
    return map;
  }, [opponents, view.players, localPlayer.id]);

  const pending = view.pendingResolution;
  const isMyResolution = Boolean(pending && pending.actorId === localPlayer.id);

  const { validTargetIds, targetMode, selfTargetMode, activeDieIndex, activeStep } =
    useMemo(() => {
      const empty = {
        validTargetIds: new Set<string>(),
        targetMode: 'none' as const,
        selfTargetMode: 'none' as const,
        activeDieIndex: null as number | null,
        activeStep: null as
          | 'flecha'
          | 'dinamite'
          | 'alvo1'
          | 'alvo2'
          | 'cerveja'
          | 'gatling'
          | null,
      };
      if (!pending || !isMyResolution) return empty;

      if (pending.kind === 'alvo1' || pending.kind === 'alvo2') {
        return {
          validTargetIds: new Set(pending.validTargetIds),
          targetMode: 'attack' as const,
          selfTargetMode: 'none' as const,
          activeDieIndex: pending.dieIndex,
          activeStep: pending.kind,
        };
      }

      if (pending.kind === 'cerveja' || pending.kind === 'sid_heal') {
        const set = new Set(pending.validTargetIds);
        return {
          validTargetIds: set,
          targetMode: 'heal' as const,
          selfTargetMode: set.has(localPlayer.id) ? ('heal' as const) : ('none' as const),
          activeDieIndex: pending.kind === 'cerveja' ? pending.dieIndex : null,
          activeStep: pending.kind === 'cerveja' ? ('cerveja' as const) : null,
        };
      }

      if (pending.kind === 'kit_arrow') {
        const set = new Set(pending.validTargetIds);
        return {
          validTargetIds: set,
          targetMode: 'arrow' as const,
          selfTargetMode: set.has(localPlayer.id) ? ('arrow' as const) : ('none' as const),
          activeDieIndex: pending.dieIndex,
          activeStep: 'gatling' as const,
        };
      }

      return empty;
    }, [pending, isMyResolution, localPlayer.id]);

  // Ações de Dados e Resolução (Online + Offline)
  const handleRollDice = () => {
    if (mode === 'online') {
      socketRef.current?.emit('roll_dice', {}, (res: { ok: boolean; error?: string }) => {
        if (!res?.ok) showToast(res?.error ?? 'Não foi possível rolar.');
      });
      return;
    }
    const res = rollDice(engineRef.current, localPlayer.id);
    if (!res.ok) showToast(res.error ?? 'Não foi possível rolar.');
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  const handleToggleKeepDie = (dieIndex: number) => {
    const targetDie = view.dice[dieIndex];
    const willKeep = targetDie ? !targetDie.kept : true;
    if (mode === 'online') {
      socketRef.current?.emit(
        'toggle_keep_die',
        { dieIndex },
        (res: { ok: boolean; error?: string }) => {
          if (!res?.ok) {
            showToast(res?.error ?? 'Dado bloqueado.');
          } else {
            playDieKeepSound(willKeep);
          }
        }
      );
      return;
    }
    const res = toggleKeepDie(engineRef.current, localPlayer.id, dieIndex);
    if (!res.ok) {
      showToast(res.error ?? 'Dado bloqueado.');
    } else {
      playDieKeepSound(willKeep);
    }
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  const handleFinishRolling = () => {
    if (mode === 'online') {
      socketRef.current?.emit(
        'finish_rolling',
        {},
        (res: { ok: boolean; error?: string }) => {
          if (!res?.ok) showToast(res?.error ?? 'Erro ao encerrar rolagens.');
        }
      );
      return;
    }
    const res = finishRolling(engineRef.current, localPlayer.id);
    if (!res.ok) showToast(res.error ?? 'Erro ao encerrar rolagens.');
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  const sendResolution = (payload: Parameters<typeof resolvePendingAction>[2]) => {
    setSlabDouble(false);
    if (mode === 'online') {
      socketRef.current?.emit(
        'resolve_action',
        payload,
        (res: { ok: boolean; error?: string }) => {
          if (!res?.ok) showToast(res?.error ?? 'Escolha inválida.');
        }
      );
      return;
    }
    const res = resolvePendingAction(engineRef.current, localPlayer.id, payload);
    if (!res.ok) showToast(res.error ?? 'Escolha inválida.');
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  const handleSelectTarget = (target: Player) => {
    if (!isMyResolution) return;
    sendResolution({ targetId: target.id, useSlabDouble: slabDouble });
  };

  const handleSelectSelf = () => {
    if (!isMyResolution) return;
    sendResolution({ targetId: localPlayer.id });
  };

  const handleSkipAction = () => {
    if (!isMyResolution || !pending || pending.kind === 'bart_choice') return;
    playCardSound();
    sendResolution({ skip: true });
  };

  const skipLabel = (() => {
    if (!pending || !isMyResolution || pending.kind === 'bart_choice') return null;
    if (pending.kind === 'alvo1') return 'Não usar este Alvo (1)';
    if (pending.kind === 'alvo2') return 'Não usar este Alvo (2)';
    if (pending.kind === 'cerveja') return 'Não usar esta Cerveja';
    if (pending.kind === 'sid_heal') return 'Pular cura do Dr. Sid';
    if (pending.kind === 'kit_arrow') return 'Não descartar flecha';
    return 'Não usar este dado';
  })();

  const handleConfirmIntro = () => {
    playCardSound();
    if (mode === 'online') {
      socketRef.current?.emit(
        'confirm_intro',
        {},
        (res: { ok: boolean; error?: string }) => {
          if (!res?.ok) showToast(res?.error ?? 'Erro ao confirmar leitura.');
        }
      );
      return;
    }
    confirmIntroReady(engineRef.current, localPlayer.id);
    setView(sanitizeStateForPlayer(engineRef.current, 'p1'));
  };

  const handleSendMessage = (text: string) => {
    if (mode === 'online') {
      socketRef.current?.emit('send_chat', { text });
      return;
    }
    const now = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, sender: 'Você', text, time: now },
    ]);
  };

  if (mode === 'lobby') {
    return (
      <Lobby
        connected={connected}
        room={room}
        myPlayerId={myOnlineId}
        error={lobbyError}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onAddBot={handleAddBot}
        onRemoveBot={handleRemoveBot}
        onStartGame={handleStartOnlineGame}
        onPlayOffline={() => {
          setMessages([
            {
              id: 'm1',
              sender: 'Saloon',
              text: 'Os 5 dados estão na mesa e as 9 flechas no centro. Boa sorte!',
              time: 'Agora',
            },
          ]);
          restartOfflineGame(playerCount);
          setMode('offline');
        }}
      />
    );
  }

  const guidanceText = (() => {
    if (view.winner) return view.winner.title;
    if (view.waitingIntroCount > 0) {
      return `Aguardando ${view.waitingIntroCount} jogador(es) lerem suas cartas...`;
    }
    if (pending && isMyResolution) {
      if (pending.kind === 'sid_heal') {
        return 'Dr. Sid — Clique em qualquer jogador (ou na sua carta abaixo) para recuperar +1 bala';
      }
      if (pending.kind === 'alvo1') {
        return 'Alvo (1) — Clique em um jogador destacado para disparar a 1 lugar de distância';
      }
      if (pending.kind === 'alvo2') {
        return 'Alvo (2) — Clique em um jogador destacado para disparar a 2 lugares de distância';
      }
      if (pending.kind === 'cerveja') {
        return 'Cerveja — Clique em um aliado ou na sua carta de personagem abaixo para recuperar +1 bala';
      }
      if (pending.kind === 'kit_arrow') {
        return 'Caçador Carlson — Clique em um jogador (ou na sua carta) para descartar 1 flecha';
      }
    }
    if (!isMyTurn) {
      return `Turno de ${turnPlayer?.name ?? '...'} (${turnPlayer?.characterName ?? ''})`;
    }
    if (view.phase === 'rolar' && view.rollsUsed === 0) {
      return 'Sua vez — Lance os 5 Dados no centro do feltro';
    }
    if (view.phase === 'rolar') {
      return 'Clique nos dados que deseja manter e rerrole os demais, ou aceite o resultado';
    }
    return 'Resolvendo dados na mesa...';
  })();

  const canSlabDouble =
    isMyResolution &&
    Boolean(
      pending &&
        (pending.kind === 'alvo1' || pending.kind === 'alvo2') &&
        pending.canSlabDouble
    );

  return (
    <div className="arena-root">
      {/* HUD Superior Esquerdo */}
      <div className="hud-top-left">
        <div className="hud-logo-chip">
          <span className="hud-logo-text">Poeira &amp; Chumbo</span>
          {mode === 'online' && room?.code && (
            <span className="hud-room-tag">Sala {room.code}</span>
          )}
        </div>

        {mode === 'offline' && (
          <div className="hud-player-picker" title="Jogadores na mesa (3 a 8)">
            <Users size={14} />
            {[3, 4, 5, 6, 7, 8].map((count) => (
              <button
                key={count}
                type="button"
                className={`hud-count-btn ${playerCount === count ? 'is-active' : ''}`}
                onClick={() => {
                  setPlayerCount(count);
                  restartOfflineGame(count);
                }}
              >
                {count}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* HUD Superior Direito */}
      <div className="hud-top-right">
        <button
          type="button"
          className="hud-pill-btn"
          onClick={() => {
            const next = !soundMuted;
            setMutedState(next);
            setSoundMuted(next);
          }}
          title={soundMuted ? 'Ativar som' : 'Silenciar'}
        >
          {soundMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {mode === 'offline' && (
          <button
            type="button"
            className="hud-pill-btn"
            onClick={() => restartOfflineGame(playerCount)}
            title="Nova Partida"
          >
            <RotateCcw size={15} />
            <span>Nova Mesa</span>
          </button>
        )}

        <button
          type="button"
          className="hud-pill-btn"
          onClick={() => setMode('lobby')}
          title="Voltar ao Menu"
        >
          <ArrowLeft size={15} />
          <span>Menu</span>
        </button>

        <button
          type="button"
          className="hud-pill-btn"
          onClick={() => setRulesOpen(true)}
          title="Folheto de Regras dos Dados"
        >
          <HelpCircle size={15} />
          <span>Regras</span>
        </button>

        <button
          type="button"
          className="hud-pill-btn hud-pill-btn--accent"
          onClick={() => setDrawerOpen((v) => !v)}
        >
          <MessageSquare size={15} />
          <span>Histórico &amp; Chat</span>
        </button>
      </div>

      {feedback && <div className="toast-banner">{feedback}</div>}

      {/* Overlay de Combate e Flechas em Tela Cheia */}
      <CombatTracerOverlay
        shot={activeShot}
        arrowEvent={activeArrow}
        localPlayerId={localPlayer.id}
        players={view.players}
      />

      {/* Mesa Principal */}
      <OvalTable
        localPlayerId={localPlayer.id}
        currentTurnPlayerId={view.currentTurnPlayerId}
        activeActorId={activeActorId}
        turnPlayerName={turnPlayer?.name ?? '...'}
        turnCharacterName={turnPlayer?.characterName ?? ''}
        turnSecondsLeft={turnSecondsLeft}
        turnProgressPct={turnProgressPct}
        opponents={opponents}
        distances={distances}
        validTargetIds={validTargetIds}
        targetMode={targetMode}
        arrowPile={view.arrowPile}
        guidanceText={guidanceText}
        dice={view.dice}
        rollsUsed={view.rollsUsed}
        maxRolls={view.maxRolls}
        rollAnimId={view.rollAnimId}
        isMyTurn={isMyTurn}
        isRollPhase={view.phase === 'rolar'}
        activeDieIndex={activeDieIndex}
        canSlabDouble={canSlabDouble}
        slabDoubleChecked={slabDouble}
        skipLabel={skipLabel}
        vfx={vfx}
        activeShot={activeShot}
        recoil={recoil}
        onSkipAction={handleSkipAction}
        onToggleSlabDouble={() => setSlabDouble((v) => !v)}
        onToggleKeepDie={handleToggleKeepDie}
        onRollDice={handleRollDice}
        onFinishRolling={handleFinishRolling}
        onSelectTarget={handleSelectTarget}
      />

      {/* Rodapé: Carta do Personagem + Carta de Identidade à esquerda | Carta de Resumo dos Dados ao centro */}
      <footer className="arena-bottom-bar">
        <CharacterCard
          player={localPlayer}
          hideRole={hideRole}
          isMyTurn={isMyTurn}
          isMyAction={isMyAction}
          turnSecondsLeft={turnSecondsLeft}
          turnProgressPct={turnProgressPct}
          recentAttackerName={recentAttackerName}
          selfTargetMode={selfTargetMode}
          onSelectSelf={handleSelectSelf}
          onToggleRole={() => setHideRole((v) => !v)}
        />

        <DiceSummaryCard activeStep={activeStep} />

        <div className="arena-turn-corner">
          <div className={`local-turn-tag ${isMyTurn ? 'local-turn-tag--active' : ''}`}>
            <span className="local-turn-tag__label">
              {isMyTurn ? 'SEU TURNO AGORA' : 'JOGANDO AGORA'}
            </span>
            <span className="local-turn-tag__name">
              {isMyTurn ? `${localPlayer.name} (Você)` : turnPlayer?.name ?? '...'}
            </span>
            {isMyTurn ? (
              <span className="local-turn-tag__live">LANCE OU RESOLVA OS DADOS</span>
            ) : (
              <span className="local-turn-tag__wait">
                {turnPlayer?.characterName ?? 'Aguardando...'}
              </span>
            )}
          </div>
        </div>
      </footer>

      <SidePanel
        logs={view.logs}
        messages={messages}
        onSendMessage={handleSendMessage}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <PromptModal
        pending={view.pendingResolution}
        winner={view.winner}
        localPlayer={localPlayer}
        players={view.players}
        arrowPile={view.arrowPile}
        turnSecondsLeft={turnSecondsLeft}
        isAwaitingMyIntro={view.isAwaitingMyIntro}
        onConfirmIntro={handleConfirmIntro}
        onBartChoice={(takeArrow) => sendResolution({ bartTakeArrow: takeArrow })}
        onRestart={() => {
          if (mode === 'online') {
            setMode('lobby');
          } else {
            restartOfflineGame(playerCount);
          }
        }}
      />
    </div>
  );
};

export default App;
