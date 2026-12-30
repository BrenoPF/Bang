import React from 'react';
import { HelpCircle, X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="western-modal western-modal--rules"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rules-modal__header">
          <div className="rules-modal__title">
            <HelpCircle size={22} />
            <h2>Folheto de Regras — Poeira &amp; Chumbo (Jogo de Dados)</h2>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="rules-modal__grid">
          <section className="rules-box">
            <h3>1. Seu Turno e Rerrolagens</h3>
            <ul>
              <li>Role todos os <strong>5 dados</strong>.</li>
              <li>Você pode clicar nos dados para <strong>Manter</strong> e rerrolar os restantes até <strong>2 vezes</strong> (máximo 3 rolagens; 4 com <em>Duque Sortudo</em>).</li>
              <li>Na 2ª ou 3ª rolagem, você também pode destravar e rerrolar dados que tinha mantido antes.</li>
              <li><strong>Dinamites NÃO podem ser rerroladas!</strong> E quaisquer <strong>Flechas</strong> roladas são resolvidas <strong>imediatamente</strong> após cada rolagem.</li>
            </ul>
          </section>

          <section className="rules-box">
            <h3>2. Ordem Oficial dos 6 Símbolos</h3>
            <ul>
              <li><strong>1. 🏹 Flecha Indígena (Imediato):</strong> pegue 1 flecha da pilha (total 9). Quem pegar a <strong>9ª flecha</strong> dispara o ataque: todos perdem <strong>1 vida por flecha</strong> e devolvem todas à pilha.</li>
              <li><strong>2. 🧨 Dinamite:</strong> se acumular <strong>3 ou mais</strong>, perde 1 vida na hora e não pode rerrolar mais (resolve o restante dos dados se continuar vivo).</li>
              <li><strong>3A. 🎯 Alvo (1):</strong> escolha um jogador vivo a <strong>1 lugar</strong> (esquerda ou direita) para perder 1 vida.</li>
              <li><strong>3B. 🎯 Alvo (2):</strong> escolha um jogador a <strong>exatamente 2 lugares</strong> (com apenas 2 ou 3 vivos, funciona como Alvo 1).</li>
              <li><strong>4. 🍺 Cerveja:</strong> qualquer jogador vivo (inclusive você) ganha <strong>+1 vida</strong> (até o máximo inicial).</li>
              <li><strong>5. 🔵 Metralhadora Gatling:</strong> com <strong>3 ou mais</strong> (2 com <em>Bento the Kid</em>), todos os outros vivos perdem 1 vida e você <strong>descarta todas as suas flechas</strong>!</li>
            </ul>
          </section>

          <section className="rules-box">
            <h3>3. Funções Secretas e Objetivos</h3>
            <ul>
              <li><strong>Apenas o Xerife revela sua carta</strong> (+2 balas de vida adicionais e joga o primeiro turno). Todos os outros jogadores mantêm sua função <strong>em segredo</strong> até serem eliminados!</li>
              <li><strong>Xerife:</strong> vence com os Assistentes eliminando todos os Fora da Lei e Renegados.</li>
              <li><strong>Assistente:</strong> ajuda e protege o Xerife (vence junto com ele).</li>
              <li><strong>Fora da Lei:</strong> vencem em equipe se o Xerife for eliminado (exceto se um Renegado for o único sobrevivente).</li>
              <li><strong>Renegado:</strong> joga sozinho e vence apenas se for o <strong>último sobrevivente</strong> vivo na mesa.</li>
            </ul>
          </section>

          <section className="rules-box">
            <h3>4. Distribuição de Funções (Sempre com Xerife)</h3>
            <ul>
              <li><strong>3 jogadores:</strong> 1 Xerife, 1 Renegado, 1 Fora da Lei.</li>
              <li><strong>4 jogadores:</strong> 1 Xerife, 1 Renegado, 2 Fora da Lei.</li>
              <li><strong>5 jogadores:</strong> 1 Xerife, 1 Renegado, 2 Fora da Lei, 1 Assistente.</li>
              <li><strong>6 jogadores:</strong> 1 Xerife, 1 Renegado, 3 Fora da Lei, 1 Assistente.</li>
              <li><strong>7 jogadores:</strong> 1 Xerife, 1 Renegado, 3 Fora da Lei, 2 Assistentes.</li>
              <li><strong>8 jogadores:</strong> 1 Xerife, 2 Renegados (cada um por si), 3 Fora da Lei, 2 Assistentes.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
