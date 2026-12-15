import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import sprite from './assets/mascote.png';

const tips = [
  'Confira seu espelho de ponto antes do fechamento. Se encontrar uma divergência, avise o RH.',
  'Esqueceu de bater o ponto? Anote o horário real e solicite o ajuste pelo canal da empresa.',
  'Mudou de turno? Confira a escala atualizada e confirme o novo horário com sua liderança.',
  'Confira seu saldo de banco de horas antes de combinar uma compensação ou folga.',
  'Ao solicitar um ajuste de ponto, inclua a data e informe qual marcação precisa ser corrigida.',
  'Use a calculadora para planejar o dia. No ponto, registre os horários que você realmente cumpriu.',
];

export function Mascot() {
  const [tipIndex, setTipIndex] = useState(0);

  return (
    <aside className="mascot" aria-labelledby="mascot-name">
      <div className="mascot-stage">
        <img className="mascot-sprite" src={sprite} width="329" height="480" alt="" />
      </div>
      <div className="mascot-advice surface">
        <h2 id="mascot-name">Ale do RH</h2>
        <p className="mascot-tip" aria-live="polite" aria-atomic="true">{tips[tipIndex]}</p>
        <button
          className="button mascot-next"
          type="button"
          onClick={() => setTipIndex((index) => (index + 1) % tips.length)}
        >
          Outra dica <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
