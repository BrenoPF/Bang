import React, { useState } from 'react';
import { MessageSquare, ScrollText, Send, X } from 'lucide-react';
import { ChatMessage, LogEntry } from '../../../shared/types';

interface SidePanelProps {
  logs: LogEntry[];
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  open: boolean;
  onClose: () => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  logs,
  messages,
  onSendMessage,
  open,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'log' | 'chat'>('log');
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <aside className={`drawer-panel ${open ? 'drawer-panel--open' : ''}`}>
      <div className="drawer-header">
        <div className="drawer-tabs">
          <button
            type="button"
            className={`drawer-tab ${activeTab === 'log' ? 'drawer-tab--active' : ''}`}
            onClick={() => setActiveTab('log')}
          >
            <ScrollText size={15} />
            <span>Jogadas</span>
          </button>
          <button
            type="button"
            className={`drawer-tab ${activeTab === 'chat' ? 'drawer-tab--active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={15} />
            <span>Chat ({messages.length})</span>
          </button>
        </div>
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          aria-label="Fechar painel"
        >
          <X size={18} />
        </button>
      </div>

      {activeTab === 'log' ? (
        <div className="drawer-scroll">
          {logs.map((entry) => (
            <div key={entry.id} className={`log-row log-row--${entry.type}`}>
              <span className="log-row__time">{entry.time}</span>
              <span className="log-row__text">{entry.text}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="drawer-chat-wrap">
          <div className="drawer-scroll">
            {messages.map((msg) => (
              <div key={msg.id} className="chat-bubble">
                <div className="chat-bubble__meta">
                  <strong>{msg.sender}</strong>
                  <span>{msg.time}</span>
                </div>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
          <form className="drawer-chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Falar na mesa..."
              maxLength={140}
            />
            <button type="submit" aria-label="Enviar mensagem">
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
};
