export type Role = 'xerife' | 'assistente' | 'fora_da_lei' | 'renegado';

export type DieFace = 'flecha' | 'dinamite' | 'alvo1' | 'alvo2' | 'cerveja' | 'gatling';

export interface DieSlot {
  index: number;
  face: DieFace;
  kept: boolean;
  lockedDynamite: boolean;
  justRolled: boolean;
}

export type TurnPhase = 'rolar' | 'resolver' | 'reacao' | 'fim';

export type PendingResolution =
  | {
      kind: 'sid_heal';
      actorId: string;
      validTargetIds: string[];
    }
  | {
      kind: 'alvo1' | 'alvo2';
      actorId: string;
      dieIndex: number;
      validTargetIds: string[];
      canSlabDouble: boolean;
    }
  | {
      kind: 'cerveja';
      actorId: string;
      dieIndex: number;
      validTargetIds: string[];
    }
  | {
      kind: 'kit_arrow';
      actorId: string;
      dieIndex: number;
      validTargetIds: string[];
    }
  | {
      kind: 'bart_choice';
      actorId: string;
      attackerId: string | null;
      sourceLabel: string;
    };

export interface Player {
  id: string;
  name: string;
  characterId: string;
  characterName: string;
  characterTitle: string;
  characterAbility: string;
  role: Role | 'oculto';
  hp: number;
  maxHp: number;
  arrows: number;
  isAlive: boolean;
  isBot?: boolean;
  isLocal?: boolean;
  isTurn?: boolean;
  seatIndex: number;
}

export interface GameWinner {
  team: 'xerife_assistentes' | 'fora_da_lei' | 'renegado' | 'especial_3p';
  winnerIds: string[];
  title: string;
  description: string;
}

export interface ShotEvent {
  id: number;
  fromId: string;
  fromName: string;
  fromCharacterName: string;
  toId: string;
  toName: string;
  damage: number;
  weaponLabel: string;
  isGatling?: boolean;
}

export interface ArrowEvent {
  id: number;
  targetId: string;
  targetName: string;
  count: number;
  totalHeld: number;
  pileLeft: number;
  triggeredIndianAttack: boolean;
  source: 'dado' | 'forasteiro' | 'bartolomeu';
}

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  type: 'action' | 'damage' | 'heal' | 'system';
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export interface LobbyPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isBot: boolean;
  connected: boolean;
}

export interface RoomSummary {
  code: string;
  hostId: string;
  started: boolean;
  players: LobbyPlayer[];
}

export const ROLE_LABEL: Record<Role, string> = {
  xerife: 'Xerife',
  assistente: 'Assistente',
  fora_da_lei: 'Fora da Lei',
  renegado: 'Renegado',
};
