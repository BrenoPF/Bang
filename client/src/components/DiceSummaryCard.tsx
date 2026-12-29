import React from 'react';
import { DieFaceSvg } from './DiceTray';

interface DiceSummaryCardProps {
  activeStep: 'flecha' | 'dinamite' | 'alvo1' | 'alvo2' | 'cerveja' | 'gatling' | null;
}

const STEPS = [
  {
    face: 'flecha' as const,
    num: '1.',
    title: 'Flecha (Imediato)',
    desc: 'Pegue 1 flecha. A 9ª dispara o ataque!',
  },
  {
    face: 'dinamite' as const,
    num: '2.',
    title: 'Dinamite (Travada)',
    desc: '3 ou +: perde 1 vida e fim das rolagens.',
  },
  {
    face: 'alvo1' as const,
    num: '3A.',
    title: 'Alvo "1"',
    desc: '1 dano a 1 lugar de distância.',
  },
  {
    face: 'alvo2' as const,
    num: '3B.',
    title: 'Alvo "2"',
    desc: '1 dano a 2 lugares (ou 1 com ≤3 vivos).',
  },
  {
    face: 'cerveja' as const,
    num: '4.',
    title: 'Cerveja',
    desc: '+1 vida para qualquer jogador.',
  },
  {
    face: 'gatling' as const,
    num: '5.',
    title: '3× Gatling',
    desc: '1 dano nos outros e zera suas flechas!',
  },
];

export const DiceSummaryCard: React.FC<DiceSummaryCardProps> = ({ activeStep }) => {
  return (
    <div className="summary-card-parchment" aria-label="Carta de Resumo dos Dados">
      <div className="summary-card__header">CARTA DE RESUMO — ORDEM DOS DADOS</div>
      <div className="summary-card__row">
        {STEPS.map((st) => (
          <div
            key={st.face}
            className={`summary-step ${activeStep === st.face ? 'summary-step--active' : ''}`}
            title={`${st.num} ${st.title}: ${st.desc}`}
          >
            <div className="summary-step__icon">
              <DieFaceSvg face={st.face} />
            </div>
            <div className="summary-step__txt">
              <strong>
                {st.num} {st.title}
              </strong>
              <span>{st.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
