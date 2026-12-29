import React from 'react';

export interface ActionVfxEvent {
  id: string;
  kind: 'shot' | 'dodge' | 'heal' | 'duel' | 'ko';
  title: string;
  subtitle?: string;
}

interface ActionVfxOverlayProps {
  vfx: ActionVfxEvent | null;
}

export const ActionVfxOverlay: React.FC<ActionVfxOverlayProps> = ({ vfx }) => {
  if (!vfx) return null;

  return (
    <div key={vfx.id} className={`vfx-overlay vfx-overlay--${vfx.kind}`} aria-hidden="true">
      <div className="vfx-burst">
        <span className="vfx-title">{vfx.title}</span>
        {vfx.subtitle && <span className="vfx-sub">{vfx.subtitle}</span>}
      </div>
    </div>
  );
};
