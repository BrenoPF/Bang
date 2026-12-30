import React, { useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  LogIn,
  Play,
  Plus,
  UserMinus,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { RoomSummary } from '../../../shared/types';

interface LobbyProps {
  connected: boolean;
  room: RoomSummary | null;
  myPlayerId: string | null;
  error: string | null;
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (code: string, playerName: string) => void;
  onAddBot: () => void;
  onRemoveBot: () => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onPlayOffline: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({
  connected,
  room,
  myPlayerId,
  error,
  onCreateRoom,
  onJoinRoom,
  onAddBot,
  onRemoveBot,
  onStartGame,
  onLeaveRoom,
  onPlayOffline,
}) => {
  const [playerName, setPlayerName] = useState('Pistoleiro');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const isHost = room?.hostId === myPlayerId;
  const count = room?.players.length ?? 0;
  const canStart = count >= 3 && count <= 8;

  const copyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="lobby-screen">
      <div className="lobby-card">
        <div className="lobby-header">
          <h1 className="lobby-title">Poeira &amp; Chumbo</h1>
          <p className="lobby-subtitle">Jogo de Dados de Faroeste • 3 a 8 Jogadores</p>
          <div className={`conn-pill ${connected ? 'conn-pill--on' : 'conn-pill--off'}`}>
            {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
            <span>{connected ? 'Servidor Online' : 'Conectando ao servidor...'}</span>
          </div>
        </div>

        {error && <div className="lobby-error">{error}</div>}

        {!room ? (
          <div className="lobby-body">
            <label className="lobby-label">
              Seu Nome na Mesa
              <input
                type="text"
                className="lobby-input"
                value={playerName}
                maxLength={18}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Ex: Cascavel"
              />
            </label>

            <div className="lobby-split">
              <button
                type="button"
                className="btn-western btn-western--primary"
                disabled={!connected}
                onClick={() => onCreateRoom(playerName)}
              >
                <Plus size={16} /> Criar Sala Online
              </button>

              <div className="join-row">
                <input
                  type="text"
                  className="lobby-input lobby-input--code"
                  value={joinCode}
                  maxLength={6}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="CÓDIGO"
                />
                <button
                  type="button"
                  className="btn-western btn-western--secondary"
                  disabled={!connected || joinCode.trim().length < 4}
                  onClick={() => onJoinRoom(joinCode, playerName)}
                >
                  <LogIn size={16} /> Entrar
                </button>
              </div>
            </div>

            <div className="lobby-divider">
              <span>ou</span>
            </div>

            <button
              type="button"
              className="btn-western btn-western--secondary"
              onClick={onPlayOffline}
            >
              <Bot size={16} /> Jogar Offline (Vs. Bots • 3 a 8)
            </button>
          </div>
        ) : (
          <div className="lobby-body">
            <div className="invite-box">
              <div>
                <span className="invite-label">Código de Convite</span>
                <div className="invite-code">{room.code}</div>
              </div>
              <button
                type="button"
                className="btn-western btn-western--secondary btn-sm"
                onClick={copyCode}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            <div className="room-players-header">
              <span>
                <Users size={15} /> Jogadores ({count}/8)
              </span>
              {isHost && (
                <div className="bot-controls">
                  <button
                    type="button"
                    className="btn-western btn-western--secondary btn-sm"
                    onClick={onAddBot}
                    disabled={count >= 8}
                  >
                    <UserPlus size={14} /> +Bot
                  </button>
                  <button
                    type="button"
                    className="btn-western btn-western--secondary btn-sm"
                    onClick={onRemoveBot}
                    disabled={!room.players.some((p) => p.isBot)}
                  >
                    <UserMinus size={14} /> -Bot
                  </button>
                </div>
              )}
            </div>

            <ul className="room-player-list">
              {room.players.map((p) => (
                <li key={p.id} className="room-player-item">
                  <span>
                    {p.isBot && <Bot size={14} className="inline-icon" />}
                    <strong>{p.name}</strong>
                    {p.id === myPlayerId && ' (Você)'}
                  </span>
                  <span className="room-player-badges">
                    {p.isHost && <span className="badge-host">Anfitrião</span>}
                    {p.isBot && <span className="badge-bot">Bot</span>}
                  </span>
                </li>
              ))}
            </ul>

            {isHost ? (
              <button
                type="button"
                className="btn-western btn-western--primary"
                disabled={!canStart}
                onClick={onStartGame}
              >
                <Play size={16} />
                {canStart
                  ? `Iniciar Partida (${count} jogadores)`
                  : `Aguardando mínimo de 3 jogadores (${count}/3)`}
              </button>
            ) : (
              <p className="waiting-host">Aguardando o anfitrião iniciar a partida...</p>
            )}

            <button
              type="button"
              className="btn-western btn-western--secondary btn-sm"
              onClick={onLeaveRoom}
            >
              <ArrowLeft size={15} /> Voltar ao Menu
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
