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
            <h3>3. Identidades e Vitória (4 a 8 Jogadores)</h3>
            <ul>
              <li><strong>⭐ Xerife (revelado, +2 balas e começa):</strong> vence com os Assistentes se todos os Fora da Lei e Renegados morrerem.</li>
              <li><strong>🛡 Assistente:</strong> ajuda e protege o Xerife.</li>
              <li><strong>💀 Fora da Lei:</strong> vencem como equipe se o Xerife for eliminado (a menos que um Renegado seja o único sobrevivente).</li>
              <li><strong>🐍 Renegado:</strong> deve ser o <strong>único sobrevivente</strong> no jogo (em 8 jogadores, cada Renegado joga sozinho).</li>
            </ul>
          </section>

          <section className="rules-box">
            <h3>4. Regras Especiais para 3 Jogadores</h3>
            <ul>
              <li>1 <strong>Assistente</strong> (começa), 1 <strong>Renegado</strong> e 1 <strong>Fora da Lei</strong> — todos com <strong>identidade aberta</strong>!</li>
              <li><strong>Assistente</strong> deve eliminar o Renegado; <strong>Renegado</strong> deve eliminar o Fora da Lei; <strong>Fora da Lei</strong> deve eliminar o Assistente.</li>
              <li>Você vence na hora se <strong>causar pessoalmente</strong> a perda da última vida do seu alvo!</li>
              <li>Se o seu alvo morrer por outra pessoa, flechas ou dinamite, os 2 restantes lutam para ser o <strong>único sobrevivente</strong>.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
