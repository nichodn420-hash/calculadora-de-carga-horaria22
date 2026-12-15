import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { ArrowRight, Check, UsersRound, X } from 'lucide-react';
import luisa from './assets/ale-e-luisa.png';
import nicholas from './assets/ale-e-nicholas.png';
import thiago from './assets/ale-e-thiago.png';
import ana from './assets/ale-e-ana.png';
import ricardo from './assets/ale-e-ricardo.png';
import luis from './assets/ale-e-luis.png';
import mother from './assets/ale-e-mae.png';
import felicia from './assets/ale-e-felicia.png';
import alePortrait from './assets/ale-do-rh.png';
import luisaPortrait from './assets/luisa-do-rh.png';
import nicholasPortrait from './assets/nicholas-do-rh.png';
import thiagoPortrait from './assets/thiago-do-rh.png';
import anaPortrait from './assets/ana-do-rh.png';
import ricardoPortrait from './assets/ricardo-do-rh.png';
import luisPortrait from './assets/luis-do-rh.png';
import motherPortrait from './assets/mae-da-ale-do-rh.png';
import feliciaPortrait from './assets/felicia-do-rh.png';

const roster = [
  { id: 'luisa', name: 'Luisa do RH', poses: luisa, portrait: luisaPortrait },
  { id: 'nicholas', name: 'Nicholas do RH', poses: nicholas, portrait: nicholasPortrait },
  { id: 'thiago', name: 'Thiago do RH', poses: thiago, portrait: thiagoPortrait },
  { id: 'ana', name: 'Ana do RH', poses: ana, portrait: anaPortrait },
  { id: 'ricardo', name: 'Ricardo do RH', poses: ricardo, portrait: ricardoPortrait },
  { id: 'luis', name: 'Luis do RH', poses: luis, portrait: luisPortrait },
  { id: 'mae', name: 'Mãe da Ale do RH', poses: mother, portrait: motherPortrait },
  { id: 'felicia', name: 'Felicia do RH', poses: felicia, portrait: feliciaPortrait },
] as const;

export type MascotProfile = (typeof roster)[number];

const mascotStorageKey = 'carga-horaria:ultimo-avatar-rh';

export function selectMascotOnOpen(): MascotProfile {
  let previousId: string | null = null;
  try {
    previousId = window.localStorage.getItem(mascotStorageKey);
  } catch {
    // A new companion can still be selected without browser storage.
  }

  const candidates = roster.filter(({ id }) => id !== previousId);
  const next = candidates[Math.floor(Math.random() * candidates.length)] ?? roster[0];
  rememberMascot(next);
  return next;
}

export function rememberMascot(profile: MascotProfile) {
  try {
    window.localStorage.setItem(mascotStorageKey, profile.id);
  } catch {
    // The current selection still works when browser storage is unavailable.
  }
}

const tips = [
  'Confira seu espelho de ponto antes do fechamento. Se encontrar uma divergência, avise o RH.',
  'Esqueceu de bater o ponto? Anote o horário real e solicite o ajuste pelo canal da empresa.',
  'Mudou de turno? Confira a escala atualizada e confirme o novo horário com sua liderança.',
  'Confira seu saldo de banco de horas antes de combinar uma compensação ou folga.',
  'Ao solicitar um ajuste de ponto, inclua a data e informe qual marcação precisa ser corrigida.',
  'Use a calculadora para planejar o dia. No ponto, registre os horários que você realmente cumpriu.',
];

export function Mascot({ profile, mood, celebrations, onChangeCharacter }: {
  profile: MascotProfile;
  mood: 'greeting' | 'working' | 'celebrating';
  celebrations: number;
  onChangeCharacter: () => void;
}) {
  const [tipIndex, setTipIndex] = useState(0);
  const tipDialog = useRef<HTMLDialogElement>(null);

  function nextTip() {
    setTipIndex((index) => (index + 1) % tips.length);
  }

  return (
    <aside className="mascot" aria-labelledby="mascot-name">
      <div className="mascot-stage" key={celebrations} data-mood={mood} data-partner={profile.id} aria-hidden="true">
        <span className="mascot-figures" style={{ backgroundImage: `url('${profile.poses}')` }} />
        {mood === 'celebrating' && (
          <span className="mascot-fireworks">
            {Array.from({ length: 7 }, (_, burst) => <span className="mascot-burst" key={burst} />)}
          </span>
        )}
      </div>
      <div className="mascot-advice surface">
        <h2 id="mascot-name">Ale do RH <span>com {profile.name}</span></h2>
        <p className="mascot-tip mascot-inline-tip" aria-live="polite" aria-atomic="true">{tips[tipIndex]}</p>
        <div className="mascot-actions">
          <button
            className="button mascot-next"
            type="button"
            aria-haspopup="dialog"
            aria-controls="mascot-picker"
            onClick={onChangeCharacter}
          >
            <UsersRound size={16} aria-hidden="true" />
            <span>Trocar<span className="action-detail"> personagem</span></span>
          </button>
          <button
            className="button mascot-tip-button mascot-inline-tip"
            type="button"
            onClick={nextTip}
          >
            Outra dica <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            className="button mascot-tip-button mascot-open-tips"
            type="button"
            aria-haspopup="dialog"
            aria-controls="mascot-tips"
            onClick={() => tipDialog.current?.showModal()}
          >
            Dicas do RH
          </button>
        </div>
      </div>
      <dialog className="family-picker mascot-tip-dialog" id="mascot-tips" ref={tipDialog} aria-labelledby="tips-title">
        <div className="family-heading">
          <h2 id="tips-title">Dicas do RH</h2>
          <form method="dialog">
            <button className="button family-close" aria-label="Fechar dicas"><X size={18} aria-hidden="true" /></button>
          </form>
        </div>
        <p className="mascot-tip" aria-live="polite" aria-atomic="true">{tips[tipIndex]}</p>
        <button className="button mascot-tip-button" type="button" onClick={nextTip}>
          Outra dica <ArrowRight size={16} aria-hidden="true" />
        </button>
      </dialog>
    </aside>
  );
}

export function MascotPicker({ pickerRef, selected, onSelect }: {
  pickerRef: RefObject<HTMLDialogElement | null>;
  selected: MascotProfile;
  onSelect: (profile: MascotProfile) => void;
}) {
  return (
    <dialog
      id="mascot-picker"
      className="family-picker"
      ref={pickerRef}
      aria-labelledby="family-title"
      aria-describedby="family-description"
    >
      <header className="family-heading">
        <div>
          <h2 id="family-title">Família do RH</h2>
          <p id="family-description">Escolha quem vai ficar ao lado da Ale.</p>
        </div>
        <form method="dialog">
          <button className="button family-close" type="submit" aria-label="Fechar seleção">
            <X size={20} aria-hidden="true" />
          </button>
        </form>
      </header>

      <ul className="family-lineup">
        <li>
          <div className="family-member family-host">
            <img src={alePortrait} width="329" height="480" alt="" />
            <span className="family-label">Ale do RH</span>
          </div>
        </li>
        {roster.map((profile) => (
          <li key={profile.id}>
            <button
              className="family-member family-option"
              type="button"
              aria-pressed={selected.id === profile.id}
              onClick={() => onSelect(profile)}
            >
              <img src={profile.portrait} width="329" height="480" alt="" />
              <span className="family-label">{profile.name}</span>
              {selected.id === profile.id && (
                <span className="family-check"><Check size={14} aria-hidden="true" /></span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
