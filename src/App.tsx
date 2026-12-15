import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  BriefcaseBusiness, CalendarDays, Clock3, Coffee, Download, Eraser,
  Info, LogIn, LogOut, RotateCcw, Timer,
} from 'lucide-react';
import { calculateShift, formatTime, parseTime } from './time.mjs';
import { Mascot } from './Mascot';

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

const defaultValues: Values = { arrival: '06:40', departure: '15:44', work: '08:24', breakTime: '00:40' };
const emptyValues: Values = { arrival: '', departure: '', work: '', breakTime: '' };

export function App() {
  const [mode, setMode] = useState<Mode>('departure');
  const [values, setValues] = useState(emptyValues);
  const [visited, setVisited] = useState<Partial<Record<Field['name'], boolean>>>({});
  const clockInput = useRef<HTMLInputElement>(null);

  const referenceName = mode === 'departure' ? 'arrival' : 'departure';
  const fields = [clockFields[referenceName], ...durationFields];
  const referenceTime = parseTime(values[referenceName], 'clock');
  const work = parseTime(values.work, 'duration');
  const breakTime = parseTime(values.breakTime, 'duration');
  const shift = referenceTime !== null && work !== null && breakTime !== null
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
  }

  function changeValue(field: Field, value: string) {
    const minutes = /^\d{4}$/.test(value) ? parseTime(value, field.kind) : null;
    setValues((current) => ({
      ...current,
      [field.name]: minutes === null ? value : formatTime(minutes),
    }));
  }

  function finishEditing(field: Field) {
    setVisited((current) => ({ ...current, [field.name]: true }));
    setValues((current) => {
      const minutes = parseTime(current[field.name], field.kind);
      const value = minutes === null ? current[field.name].trim() : formatTime(minutes);
      return { ...current, [field.name]: value };
    });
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
          <section className="calculator-inputs" aria-labelledby="inputs-title">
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
                const showError = value.trim() !== '' && parsed[field.name] === null
                  && (visited[field.name] || value.trim().length >= 5);
                const error = field.kind === 'clock'
                  ? 'Use um horário entre 00:00 e 23:59.'
                  : 'Use até 99 horas e 59 minutos.';

                return (
                  <div className="field" key={field.name}>
                    <label htmlFor={field.name}>{field.label}</label>
                    <div className="field-control">
                      <input
                        id={field.name}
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
                        onChange={(event) => changeValue(field, event.currentTarget.value)}
                        onBlur={() => finishEditing(field)}
                      />
                      <field.icon size={17} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    {showError && <p className="field-error" id={`${field.name}-error`}>{error}</p>}
                  </div>
                );
              })}
            </div>

            <div className="actions">
              <button
                className="button button-neutral"
                type="button"
                onClick={() => {
                  setValues(emptyValues);
                  setVisited({});
                  clockInput.current?.focus();
                }}
              >
                <Eraser size={17} aria-hidden="true" />
                Limpar campos
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  setValues(defaultValues);
                  setVisited({});
                }}
              >
                <RotateCcw size={17} aria-hidden="true" />
                Restaurar padrão
              </button>
            </div>
          </section>

          <ShiftResult mode={mode} shift={shift} resultTime={resultTime} />
        </div>
        <Mascot />
      </div>

      <section className="summary surface" aria-labelledby="summary-title">
        <h2 id="summary-title">Resumo da jornada</h2>
        <dl className="summary-grid">
          {fields.map(({ name, label, icon: Icon }) => {
            const minutes = parsed[name];
            return (
              <SummaryItem key={name} icon={Icon} label={label}>
                {minutes === null ? '—' : formatTime(minutes)}
              </SummaryItem>
            );
          })}
          <SummaryItem icon={Timer} label="Total de permanência" total>
            {shift ? `${Math.floor(shift.duration / 60)}h ${String(shift.duration % 60).padStart(2, '0')}min` : '—'}
          </SummaryItem>
        </dl>
      </section>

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

function ShiftResult({ mode, shift, resultTime }: { mode: Mode; shift: Shift | null; resultTime: string | null }) {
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
          <span className="result-hint">Preencha os três campos com horários válidos.</span>
        )}
      </output>
    </section>
  );
}

function SummaryItem({ icon: Icon, label, children, total = false }: {
  icon: Field['icon'];
  label: string;
  children: string;
  total?: boolean;
}) {
  return (
    <div className={total ? 'summary-item summary-total' : 'summary-item'}>
      <dt>
        <span className="summary-icon"><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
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
      Instalar app
    </button>
  );
}
