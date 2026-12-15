import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import {
  BriefcaseBusiness, Calculator, CalendarDays, Check, Clock3, Coffee, Download, Eraser,
  Info, LogIn, LogOut, RotateCcw,
} from 'lucide-react';
import { calculateShift, formatTime, parseTime } from './time.mjs';
import { Mascot, MascotPicker, rememberMascot } from './Mascot';
import type { MascotProfile } from './Mascot';

const clockFields = {
  arrival: { name: 'arrival', label: 'Horário de entrada', kind: 'clock', icon: LogIn, action: 'Calcular entrada' },
  departure: { name: 'departure', label: 'Horário de saída', kind: 'clock', icon: LogOut, action: 'Calcular saída' },
} as const;
const durationFields = [
  { name: 'work', label: 'Carga horária diária', kind: 'duration', icon: BriefcaseBusiness },
  { name: 'breakTime', label: 'Tempo de intervalo', kind: 'duration', icon: Coffee },
] as const;

type Mode = keyof typeof clockFields;
type Field = (typeof clockFields)[Mode] | (typeof durationFields)[number];
type Values = Record<Field['name'], string>;
type Shift = ReturnType<typeof calculateShift>;
type Submission = 'editing' | 'invalid' | 'confirmed';

const defaultValues: Values = { arrival: '06:40', departure: '15:44', work: '08:24', breakTime: '00:40' };
const emptyValues: Values = { arrival: '', departure: '', work: '', breakTime: '' };

export function App({ initialMascot }: { initialMascot: MascotProfile }) {
  const [mascot, setMascot] = useState(initialMascot);
  const [mode, setMode] = useState<Mode>('departure');
  const [values, setValues] = useState(emptyValues);
  const [visited, setVisited] = useState<Partial<Record<Field['name'], boolean>>>({});
  const [submission, setSubmission] = useState<Submission>('editing');
  const [isTyping, setIsTyping] = useState(false);
  const [celebrations, setCelebrations] = useState(0);
  const clockInput = useRef<HTMLInputElement>(null);
  const mascotPicker = useRef<HTMLDialogElement>(null);

  function openMascotPicker() {
    const dialog = mascotPicker.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  const referenceName = mode === 'departure' ? 'arrival' : 'departure';
  const fields = [clockFields[referenceName], ...durationFields];
  const referenceTime = parseTime(values[referenceName], 'clock');
  const work = parseTime(values.work, 'duration');
  const breakTime = parseTime(values.breakTime, 'duration');
  const shift = submission === 'confirmed' && referenceTime !== null && work !== null && breakTime !== null
    ? calculateShift(referenceTime, work, breakTime, mode)
    : null;
  const resultTime = shift ? formatTime(shift.time) : null;
  const parsed = { [referenceName]: referenceTime, work, breakTime };

  function changeMode(nextMode: Mode) {
    if (nextMode === mode) return;
    if (resultTime !== null) {
      setValues((current) => ({ ...current, [mode]: resultTime }));
    }
    setMode(nextMode);
    setSubmission('editing');
  }

  function changeValue(field: Field, value: string) {
    const minutes = /^\d{4}$/.test(value) ? parseTime(value, field.kind) : null;
    setSubmission((current) => current === 'confirmed' ? 'editing' : current);
    setValues((current) => ({
      ...current,
      [field.name]: minutes === null ? value : formatTime(minutes),
    }));
  }

  function finishEditing(field: Field) {
    setIsTyping(false);
    setVisited((current) => ({ ...current, [field.name]: true }));
    setValues((current) => {
      const minutes = parseTime(current[field.name], field.kind);
      const value = minutes === null ? current[field.name].trim() : formatTime(minutes);
      return { ...current, [field.name]: value };
    });
  }

  function confirmCalculation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalidField = fields.find(({ name }) => parsed[name] === null);
    if (invalidField) {
      setSubmission('invalid');
      const input = event.currentTarget.elements.namedItem(invalidField.name);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }

    setSubmission('confirmed');
    setCelebrations((count) => count + 1);
  }

  return (
    <main className="workspace">
      <header className="page-header">
        <div className="brand">
          <span className="brand-mark"><Clock3 size={30} strokeWidth={1.8} aria-hidden="true" /></span>
          <div>
            <h1>Calculadora de Carga Horária</h1>
            <p>Descubra facilmente seu horário de entrada ou saída.</p>
          </div>
        </div>
        <InstallButton />
      </header>

      <div className="workbench">
        <div className="calculator surface">
          <form className="calculator-inputs" aria-labelledby="inputs-title" onSubmit={confirmCalculation}>
            <div className="section-heading">
              <h2 id="inputs-title">Dados da jornada</h2>
              <p id="time-format">Informe os horários no formato HH:MM.</p>
            </div>

            <fieldset className="mode-picker">
              <legend className="visually-hidden">Horário a calcular</legend>
              {[clockFields.departure, clockFields.arrival].map(({ name, action, icon: Icon }) => (
                <label className="mode-option" key={name}>
                  <input type="radio" name="calculation-mode" checked={mode === name} onChange={() => changeMode(name)} />
                  <span><Icon size={16} aria-hidden="true" /> {action}</span>
                </label>
              ))}
            </fieldset>

            <div className="fields">
              {fields.map((field) => {
                const value = values[field.name];
                const isEmpty = value.trim() === '';
                const showError = parsed[field.name] === null && (submission === 'invalid'
                  || (!isEmpty && (visited[field.name] || value.trim().length >= 5)));
                const rangeError = field.kind === 'clock'
                  ? 'Use um horário entre 00:00 e 23:59.'
                  : 'Use até 99 horas e 59 minutos.';

                return (
                  <div className="field" key={field.name}>
                    <label htmlFor={field.name}>{field.label}</label>
                    <div className="field-control">
                      <input
                        id={field.name}
                        name={field.name}
                        ref={field.kind === 'clock' ? clockInput : undefined}
                        type="text"
                        value={value}
                        placeholder="HH:MM"
                        inputMode="numeric"
                        autoComplete="off"
                        spellCheck={false}
                        aria-required="true"
                        aria-invalid={showError || undefined}
                        aria-describedby={showError ? `${field.name}-error` : 'time-format'}
                        onFocus={() => setIsTyping(true)}
                        onChange={(event) => changeValue(field, event.currentTarget.value)}
                        onBlur={() => finishEditing(field)}
                      />
                      <field.icon size={17} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    {showError && (
                      <p className="field-error" id={`${field.name}-error`}>
                        {isEmpty ? 'Preencha este campo.' : rangeError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="actions">
              <button className="button button-calculate" type="submit">
                <Calculator size={17} aria-hidden="true" />
                Calcular
              </button>
              <button
                className="button button-neutral"
                type="button"
                onClick={() => {
                  setValues(emptyValues);
                  setVisited({});
                  setSubmission('editing');
                  clockInput.current?.focus();
                }}
              >
                <Eraser size={17} aria-hidden="true" />
                <span>Limpar<span className="action-detail"> campos</span></span>
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  setValues(defaultValues);
                  setVisited({});
                  setSubmission('editing');
                }}
              >
                <RotateCcw size={17} aria-hidden="true" />
                <span>Restaurar<span className="action-detail"> padrão</span></span>
              </button>
            </div>
          </form>

          <ShiftResult mode={mode} shift={shift} resultTime={resultTime} confirmed={submission === 'confirmed'} />
        </div>
        <Mascot
          profile={mascot}
          mood={submission === 'confirmed' ? 'celebrating' : isTyping ? 'working' : 'greeting'}
          celebrations={celebrations}
          onChangeCharacter={openMascotPicker}
        />
      </div>

      <MascotPicker
        pickerRef={mascotPicker}
        selected={mascot}
        onSelect={(profile) => {
          setMascot(profile);
          rememberMascot(profile);
          mascotPicker.current?.close();
        }}
      />

      <p className="formula">
        <Info size={17} aria-hidden="true" />
        {mode === 'departure' ? (
          <span><strong>Horário de saída</strong> = Entrada + Carga horária + Intervalo</span>
        ) : (
          <span><strong>Horário de entrada</strong> = Saída − Carga horária − Intervalo</span>
        )}
      </p>
    </main>
  );
}

function ShiftResult({ mode, shift, resultTime, confirmed }: {
  mode: Mode;
  shift: Shift | null;
  resultTime: string | null;
  confirmed: boolean;
}) {
  const { label, icon: Icon } = clockFields[mode];
  const offset = shift?.dayOffset ?? 0;
  let dayLabel = 'No mesmo dia';
  if (offset === 1) dayLabel = 'No dia seguinte';
  if (offset === -1) dayLabel = 'No dia anterior';
  if (offset > 1) dayLabel = `${offset} dias depois`;
  if (offset < -1) dayLabel = `${-offset} dias antes`;

  const time = shift?.time ?? 0;
  const dial = {
    '--hour-hand': `${time / 2}deg`,
    '--minute-hand': `${(time % 60) * 6}deg`,
  } as CSSProperties;

  return (
    <section className="shift-result" aria-labelledby="result-title">
      <div className="clock-face" style={dial} aria-hidden="true">
        {shift && <><span className="hour-hand" /><span className="minute-hand" /></>}
      </div>
      <h2 id="result-title"><Icon size={18} aria-hidden="true" /> {label}</h2>
      <output className="result-output" aria-labelledby="result-title" aria-live="polite" aria-atomic="true">
        <span className="result-time">{resultTime ?? '—:—'}</span>
        {shift ? (
          <span className="result-day"><CalendarDays size={15} aria-hidden="true" /> {dayLabel}</span>
        ) : (
          <span className="result-hint">Preencha os campos e clique em Calcular.</span>
        )}
      </output>
      <p className="result-confirmation" role="status">
        {confirmed && <><Check size={16} aria-hidden="true" /> Cálculo confirmado</>}
      </p>
    </section>
  );
}

interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    function capturePrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    }
    function hidePrompt() {
      setInstallPrompt(null);
    }
    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('appinstalled', hidePrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('appinstalled', hidePrompt);
    };
  }, []);

  if (!installPrompt) return null;

  return (
    <button
      className="button button-install"
      type="button"
      onClick={() => {
        setInstallPrompt(null);
        void installPrompt.prompt().catch(() => undefined);
      }}
    >
      <Download size={17} aria-hidden="true" />
      <span className="action-detail">Instalar app</span>
    </button>
  );
}
