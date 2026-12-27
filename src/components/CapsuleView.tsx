import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { CHECKPOINT1_QUESTIONS, ELECTRICITY_STATIONS } from '../data/electricityCurriculum';
import { FAMILY_PROFILES } from '../data/family';
import {
  playPulseBuzzerHit,
  playShortCircuitBuzz,
  playSuccessChime,
  setContinuousBuzzer,
  speakAsPapapa,
  stopSpeaking,
} from '../lib/audio';
import { useFamilyPortal } from '../lib/store';
import type { LearnerId, ViewRoute } from '../types';
import { NotebookDialog } from './NotebookDialog';

interface CapsuleViewProps {
  learnerId: LearnerId;
  stationId: string;
  onNavigate: (route: ViewRoute) => void;
  audioEnabled: boolean;
}

export const CapsuleView: React.FC<CapsuleViewProps> = ({
  learnerId,
  stationId,
  onNavigate,
  audioEnabled,
}) => {
  const { progressByLearner, completeStation } = useFamilyPortal();
  const [savingDone, setSavingDone] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);

  const stationIndex = Math.max(
    0,
    ELECTRICITY_STATIONS.findIndex((s) => s.id === stationId)
  );
  const station = ELECTRICITY_STATIONS[stationIndex];
  const prevStation = stationIndex > 0 ? ELECTRICITY_STATIONS[stationIndex - 1] : null;
  const nextStation =
    stationIndex < ELECTRICITY_STATIONS.length - 1 ? ELECTRICITY_STATIONS[stationIndex + 1] : null;

  const profile = FAMILY_PROFILES[learnerId];
  const progress = progressByLearner[learnerId];
  const isCompleted = progress.completedStations.includes(station.id);

  useEffect(() => {
    setJustCompleted(false);
    setContinuousBuzzer(false);
    return () => {
      stopSpeaking();
      setContinuousBuzzer(false);
    };
  }, [stationId]);

  const handleComplete = async (extra?: { checkpoint1Score?: number; finalScore?: number }) => {
    setSavingDone(true);
    try {
      await completeStation(learnerId, station.id, {
        stars: station.stars,
        badgeId: station.badgeId,
        misconceptionId: station.misconceptionId,
        checkpoint1Score: extra?.checkpoint1Score,
        finalScore: extra?.finalScore,
      });
      playSuccessChime();
      setJustCompleted(true);
      if (audioEnabled) {
        speakAsPapapa(`¡Excelente trabajo, ${profile.name}! Completaste ${station.shortTitle}.`);
      }
    } finally {
      setSavingDone(false);
    }
  };

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 pb-16 pt-5">
      {/* Top breadcrumb & station progress strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'learner-hub', learnerId })}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Mapa de {profile.name}</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Progreso de estaciones">
          {ELECTRICITY_STATIONS.map((s) => {
            const done = progress.completedStations.includes(s.id);
            const active = s.id === station.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate({ name: 'capsule', learnerId, stationId: s.id })}
                aria-label={`Estación ${s.number}: ${s.shortTitle}`}
                className={`h-9 min-w-[2.25rem] rounded-xl px-2 text-xs font-extrabold transition ${
                  active
                    ? 'bg-sky-600 text-white shadow'
                    : done
                      ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300'
                      : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {s.number}
              </button>
            );
          })}
        </div>
      </div>

      {/* Papapa Companion Speech Card */}
      <section className="mt-5 rounded-3xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={FAMILY_PROFILES.papapa.avatar}
              alt="Papapa guiando la lección"
              className="h-16 w-16 shrink-0 rounded-full object-cover shadow ring-2 ring-amber-300"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                <span>{station.emoji}</span>
                <span>Estación {station.number}</span>
                {isCompleted && <span>· ¡Completada!</span>}
              </span>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {station.title}
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-slate-700 sm:text-base">
                “{station.papapaIntro[learnerId]}”
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speakAsPapapa(`${station.title}. ${station.papapaIntro[learnerId]}`)}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-amber-600 active:scale-95"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>Escuchar a Papapa</span>
          </button>
        </div>
      </section>

      {/* Interactive Station Lab Body */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        {station.id === 's0' && <Station0Exploration learnerId={learnerId} />}
        {station.id === 's1' && <Station1ClosedCircuit />}
        {station.id === 's2' && <Station2Polarity learnerId={learnerId} audioEnabled={audioEnabled} />}
        {station.id === 's3' && <Station3Conductors learnerId={learnerId} />}
        {station.id === 's4' && <Station4Switch learnerId={learnerId} />}
        {station.id === 'cp1' && (
          <Checkpoint1Prediction
            learnerId={learnerId}
            onFinishScore={(score) => void handleComplete({ checkpoint1Score: score })}
          />
        )}
        {station.id === 's5' && <Station5ResistorCapacitor />}
        {station.id === 's6' && <Station6Series />}
        {station.id === 's7' && <Station7Parallel learnerId={learnerId} />}
        {station.id === 's8' && (
          <Station8DesignAndGame
            learnerId={learnerId}
            onFinishFinal={(score) => void handleComplete({ finalScore: score })}
          />
        )}
      </section>

      {/* Scientific Takeaway + Reflection + Actions */}
      <section className="mt-6 rounded-3xl border-2 border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Lightbulb className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-emerald-950">
              Lo que descubrimos como científicos
            </h2>
            <p className="mt-1 text-sm font-semibold text-emerald-900">{station.keyTakeaway}</p>
            <p className="mt-2 text-xs italic text-emerald-800">
              Para conversar en familia: “{station.reflectionPrompt}”
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200 pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setNotebookOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-slate-800 shadow-sm ring-1 ring-emerald-200 hover:bg-emerald-50"
            >
              <BookOpen className="h-4 w-4 text-sky-600" aria-hidden="true" />
              <span>Anotar en mi Cuaderno</span>
            </button>

            {station.sandboxPreset && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({ name: 'sandbox', learnerId, preset: station.sandboxPreset })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-extrabold text-amber-950 ring-1 ring-amber-300 hover:bg-amber-200"
              >
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>Probar en Taller Libre</span>
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={savingDone}
            onClick={() => void handleComplete()}
            className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-md transition active:scale-95 ${
              isCompleted || justCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>
              {savingDone
                ? 'Guardando logro...'
                : isCompleted || justCompleted
                  ? '¡Estación Completada! (+Estrellas guardadas)'
                  : `¡Completé esta Estación! (+${station.stars} ★)`}
            </span>
          </button>
        </div>
      </section>

      {/* Bottom Prev / Next */}
      <div className="mt-6 flex items-center justify-between gap-3">
        {prevStation ? (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'capsule', learnerId, stationId: prevStation.id })}
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Anterior: {prevStation.shortTitle}</span>
          </button>
        ) : (
          <div />
        )}

        {nextStation ? (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'capsule', learnerId, stationId: nextStation.id })}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-slate-800"
          >
            <span>Siguiente: {nextStation.shortTitle}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'sandbox', learnerId })}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-amber-600"
          >
            <span>Ir al Taller Libre</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <NotebookDialog
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        learnerId={learnerId}
        defaultStationId={station.id}
        defaultCircuitSummary={`Estación ${station.number}: ${station.shortTitle}`}
      />
    </main>
  );
};

/* ============================================================
   ESTACIÓN 0: EXPLORACIÓN Y DIAGNÓSTICO DE LA LINTERNA
   ============================================================ */
const HOUSE_ITEMS = [
  { id: 'lamp', label: 'Lámpara', emoji: '💡', electric: true, note: 'Usa electricidad para dar luz.' },
  { id: 'fan', label: 'Ventilador', emoji: '🌀', electric: true, note: 'Usa un motor eléctrico para mover aire.' },
  { id: 'book', label: 'Libro de papel', emoji: '📖', electric: false, note: '¡No necesita electricidad para leerse!' },
  { id: 'fridge', label: 'Nevera', emoji: '🧊', electric: true, note: 'Usa un motor compresor para enfriar comida.' },
  { id: 'ball', label: 'Pelota', emoji: '⚽', electric: false, note: 'Se mueve con tu fuerza, no con electricidad.' },
  { id: 'blender', label: 'Licuadora', emoji: '🥤', electric: true, note: 'Tiene un motor rápido adentro.' },
];

const Station0Exploration: React.FC<{ learnerId: LearnerId }> = ({ learnerId }) => {
  const [found, setFound] = useState<string[]>([]);
  const [flashlightFix, setFlashlightFix] = useState<'none' | 'battery' | 'bulb' | 'switch'>('none');

  const toggleItem = (id: string, electric: boolean) => {
    if (!found.includes(id)) {
      setFound([...found, id]);
      if (electric) playSuccessChime();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          1. Toca los objetos de la casa que usan electricidad
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {HOUSE_ITEMS.map((item) => {
            const picked = found.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id, item.electric)}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  picked
                    ? item.electric
                      ? 'border-emerald-400 bg-emerald-50'
                      : 'border-amber-300 bg-amber-50'
                    : 'border-slate-200 bg-slate-50 hover:border-sky-300'
                }`}
              >
                <div className="text-3xl" aria-hidden="true">
                  {item.emoji}
                </div>
                <p className="mt-2 font-display text-base font-bold text-slate-900">{item.label}</p>
                {picked && (
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    {item.electric ? '⚡ ¡Sí! ' : '✨ No usa electricidad: '}
                    {item.note}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5">
        <h2 className="font-display text-xl font-bold text-slate-900">
          2. Misterio de Técnico: ¡Esta linterna dejó de encender!
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          {learnerId === 'gonzalo'
            ? 'Como Ingeniero Jefe, revisa una pieza a la vez (método de diagnóstico) para descubrir qué pudo fallar:'
            : 'Toca cada parte de la linterna para revisar por qué no prende:'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setFlashlightFix('battery')}
            className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
              flashlightFix === 'battery'
                ? 'border-amber-500 bg-amber-100 text-amber-950'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            🔋 Revisar las pilas
          </button>
          <button
            type="button"
            onClick={() => setFlashlightFix('bulb')}
            className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
              flashlightFix === 'bulb'
                ? 'border-amber-500 bg-amber-100 text-amber-950'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            💡 Revisar el bombillo
          </button>
          <button
            type="button"
            onClick={() => setFlashlightFix('switch')}
            className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
              flashlightFix === 'switch'
                ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            🎚️ Revisar el botón / contacto
          </button>
        </div>

        {flashlightFix !== 'none' && (
          <div className="mt-4 rounded-2xl bg-white p-4 text-sm font-semibold text-slate-800 ring-1 ring-sky-200">
            {flashlightFix === 'battery' && (
              <p>
                🔋 <strong>¡Gran sospecha!</strong> Las pilas pueden estar descargadas o puestas al revés.
                Un buen técnico siempre empieza revisando si hay energía en la fuente.
              </p>
            )}
            {flashlightFix === 'bulb' && (
              <p>
                💡 <strong>¡Excelente pista!</strong> Si el filamento interno del bombillo está roto o flojo,
                el camino se corta y la electricidad no puede pasar.
              </p>
            )}
            {flashlightFix === 'switch' && (
              <p>
                🎚️ <strong>¡Bingo de diagnóstico!</strong> Si el botón/interruptor está abierto o un cable
                interno no toca bien, la linterna no cierra el circuito. ¡Siempre probamos una pieza a la vez!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 1: CIRCUITO CERRADO (PRENDE / NO PRENDE + CORTO)
   ============================================================ */
type ConfigKey = 'one-wire' | 'open-gap' | 'same-point' | 'closed-loop';

const CONFIGS: {
  key: ConfigKey;
  label: string;
  lightsUp: boolean;
  isShort?: boolean;
  message: string;
}[] = [
  {
    key: 'one-wire',
    label: '1 solo cable (pila → bombillo)',
    lightsUp: false,
    message:
      '¡No prende! Aunque los electrodomésticos de casa muestran un solo cordón por fuera, adentro siempre llevan DOS cables: uno de ida y otro de vuelta.',
  },
  {
    key: 'open-gap',
    label: '2 cables, pero uno sin tocar',
    lightsUp: false,
    message:
      '¡No prende! El camino está abierto. Para que la electricidad fluya, todos los puntos de contacto deben estar cerrados.',
  },
  {
    key: 'same-point',
    label: '2 cables tocando el mismo punto',
    lightsUp: false,
    isShort: true,
    message:
      '⚠️ ¡Cortocircuito! La electricidad tomó un atajo sin pasar por el filamento del bombillo. La pila se calienta y descarga rápido.',
  },
  {
    key: 'closed-loop',
    label: '2 cables: rosca lateral + punta inferior',
    lightsUp: true,
    message:
      '💡 ¡SÍ PRENDIÓ! Formaste un CIRCUITO CERRADO completo: la electricidad entra por un punto del bombillo, ilumina el filamento y regresa a la pila.',
  },
];

const Station1ClosedCircuit: React.FC = () => {
  const [selected, setSelected] = useState<ConfigKey>('one-wire');
  const [tested, setTested] = useState<ConfigKey[]>(['one-wire']);

  const current = CONFIGS.find((c) => c.key === selected)!;

  const pickConfig = (key: ConfigKey) => {
    setSelected(key);
    if (!tested.includes(key)) setTested([...tested, key]);
    const cfg = CONFIGS.find((c) => c.key === key)!;
    if (cfg.lightsUp) playSuccessChime();
    else if (cfg.isShort) playShortCircuitBuzz();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        {/* Interactive SVG Circuit Demonstration */}
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-slate-200 bg-slate-900 p-5 text-white">
          <svg
            viewBox="0 0 360 220"
            className="h-56 w-full max-w-md"
            role="img"
            aria-label={`Esquema interactivo: ${current.label}`}
          >
            {/* Battery on left */}
            <g className={current.isShort ? 'animate-shake' : ''}>
              <rect x="38" y="65" width="54" height="90" rx="10" fill="#f59e0b" stroke="#fde68a" strokeWidth="3" />
              <rect x="52" y="53" width="26" height="12" rx="4" fill="#ef4444" />
              <text x="65" y="96" textAnchor="middle" fill="#fff" fontWeight="bold" fontSize="18">+</text>
              <text x="65" y="142" textAnchor="middle" fill="#1e293b" fontWeight="bold" fontSize="20">−</text>
              <text x="65" y="120" textAnchor="middle" fill="#1e293b" fontWeight="bold" fontSize="11">4.5V</text>
            </g>

            {/* Bulb on right */}
            <g>
              {current.lightsUp && (
                <circle cx="275" cy="92" r="46" fill="rgba(250, 204, 21, 0.35)" />
              )}
              <circle
                cx="275"
                cy="92"
                r="28"
                fill={current.lightsUp ? '#fef08a' : '#334155'}
                stroke={current.lightsUp ? '#facc15' : '#94a3b8'}
                strokeWidth="3"
              />
              {/* Filament */}
              <path
                d="M266 116 L269 92 L275 84 L281 92 L284 116"
                fill="none"
                stroke={current.lightsUp ? '#ea580c' : '#94a3b8'}
                strokeWidth="2.5"
              />
              {/* Side screw contact & bottom tip contact */}
              <rect x="261" y="118" width="28" height="18" rx="4" fill="#94a3b8" />
              <circle cx="275" cy="142" r="6" fill="#cbd5e1" />
              <text x="315" y="130" fill="#cbd5e1" fontSize="10">Rosca</text>
              <text x="315" y="148" fill="#cbd5e1" fontSize="10">Punta</text>
            </g>

            {/* Wires by configuration */}
            {selected === 'one-wire' && (
              <path
                d="M65 53 C65 24, 230 24, 261 127"
                fill="none"
                stroke="#ef4444"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}

            {selected === 'open-gap' && (
              <>
                <path d="M65 53 C65 24, 230 24, 261 127" fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                <path d="M65 155 C65 190, 170 190, 215 170" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <circle cx="222" cy="166" r="6" fill="#fbbf24" />
                <text x="235" y="188" fill="#fbbf24" fontSize="12" fontWeight="bold">¡Abierto!</text>
              </>
            )}

            {selected === 'same-point' && (
              <>
                <path d="M65 53 C65 24, 230 24, 261 127" fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                <path d="M65 155 C65 192, 235 192, 261 127" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <path
                  d="M65 155 C65 192, 235 192, 261 127 C230 24, 65 24, 65 53"
                  fill="none"
                  stroke="#fb923c"
                  strokeWidth="4"
                  className="animate-electron"
                />
                <text x="165" y="114" textAnchor="middle" fill="#fb923c" fontWeight="bold" fontSize="13">
                  ⚠️ ¡CORTOCIRCUITO!
                </text>
              </>
            )}

            {selected === 'closed-loop' && (
              <>
                <path d="M65 53 C65 24, 230 24, 261 127" fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                <path d="M65 155 C65 192, 265 192, 275 148" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <path
                  d="M65 155 C65 192, 265 192, 275 148"
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="4"
                  className="animate-electron"
                />
                <path
                  d="M261 127 C230 24, 65 24, 65 53"
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="4"
                  className="animate-electron"
                />
              </>
            )}
          </svg>
          <p className="mt-2 text-center text-sm font-bold text-amber-200">{current.message}</p>
        </div>

        {/* Selector + Scientific Table */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-slate-700">
            Prueba las 4 conexiones para llenar tu tabla científica:
          </p>
          <div className="grid gap-2.5">
            {CONFIGS.map((cfg) => (
              <button
                key={cfg.key}
                type="button"
                onClick={() => pickConfig(cfg.key)}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${
                  selected === cfg.key
                    ? cfg.lightsUp
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : cfg.isShort
                        ? 'border-rose-500 bg-rose-50 text-rose-950'
                        : 'border-sky-500 bg-sky-50 text-sky-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{cfg.label}</span>
                {tested.includes(cfg.key) && (
                  <span className="text-xs">
                    {cfg.lightsUp ? '💡 Prende' : cfg.isShort ? '⚠️ Corto' : '❌ No prende'}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3 text-xs ring-1 ring-slate-200">
            <div>
              <p className="font-extrabold text-emerald-800">✅ El bombillo SE enciende</p>
              <ul className="mt-1 list-disc pl-4 text-slate-700">
                {tested.includes('closed-loop') ? (
                  <li>2 cables en ambos puntos de contacto (camino cerrado)</li>
                ) : (
                  <li className="italic text-slate-400">¡Pruébalo arriba!</li>
                )}
              </ul>
            </div>
            <div>
              <p className="font-extrabold text-rose-800">❌ El bombillo NO se enciende</p>
              <ul className="mt-1 list-disc pl-4 text-slate-700">
                {tested
                  .filter((k) => k !== 'closed-loop')
                  .map((k) => (
                    <li key={k}>{CONFIGS.find((c) => c.key === k)?.label}</li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 2: POLARIDAD, MOTORES CON BANDERITA, PITOS Y DC VS AC
   ============================================================ */
const Station2Polarity: React.FC<{ learnerId: LearnerId; audioEnabled: boolean }> = ({
  learnerId,
  audioEnabled,
}) => {
  const [device, setDevice] = useState<'bulb' | 'motor' | 'buzzer'>('motor');
  const [flipped, setFlipped] = useState(false);

  const buzzerOn = device === 'buzzer' && !flipped;

  useEffect(() => {
    setContinuousBuzzer(buzzerOn && audioEnabled, 0.8);
    return () => setContinuousBuzzer(false);
  }, [buzzerOn, audioEnabled]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['bulb', '💡 Bombillo'],
              ['motor', '🌀 Motor con Banderita'],
              ['buzzer', '🔊 Zumbador (Pito)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setDevice(id)}
              className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                device === id
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-rose-700 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Voltear cables (+ / −)</span>
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-3xl bg-slate-900 p-6 text-white">
          <div className="mb-3 flex items-center gap-3 text-xs font-extrabold">
            <span className="rounded-full bg-red-500/20 px-3 py-1 text-red-300 ring-1 ring-red-400">
              Cable Rojo ({flipped ? 'conectado a −' : 'conectado a +'})
            </span>
            <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sky-300 ring-1 ring-sky-400">
              Flujo electrones: {flipped ? '← Derecha a Izquierda' : '→ Izquierda a Derecha'}
            </span>
          </div>

          <svg viewBox="0 0 340 190" className="h-48 w-full max-w-sm" role="img" aria-label="Laboratorio de polaridad DC">
            {/* Wire loop */}
            <rect
              x="40"
              y="40"
              width="260"
              height="110"
              rx="22"
              fill="none"
              stroke="#64748b"
              strokeWidth="6"
            />
            <rect
              x="40"
              y="40"
              width="260"
              height="110"
              rx="22"
              fill="none"
              stroke={device === 'buzzer' && flipped ? 'transparent' : '#38bdf8'}
              strokeWidth="4"
              className={flipped ? 'animate-electron-reverse' : 'animate-electron'}
            />

            {/* Battery bottom center */}
            <rect x="118" y="128" width="104" height="44" rx="10" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.5" />
            <text x="142" y="156" textAnchor="middle" fill="#1e293b" fontWeight="bold" fontSize="18">
              {flipped ? '+' : '−'}
            </text>
            <text x="198" y="156" textAnchor="middle" fill="#fff" fontWeight="bold" fontSize="18">
              {flipped ? '−' : '+'}
            </text>

            {/* Top device */}
            {device === 'bulb' && (
              <g>
                <circle cx="170" cy="40" r="32" fill="rgba(250, 204, 21, 0.35)" />
                <circle cx="170" cy="40" r="22" fill="#fef08a" stroke="#eab308" strokeWidth="3" />
                <text x="170" y="46" textAnchor="middle" fontSize="18">💡</text>
              </g>
            )}

            {device === 'motor' && (
              <g transform="translate(170, 40)">
                <circle r="28" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />
                <g className={flipped ? 'animate-spin-ccw' : 'animate-spin-cw'}>
                  <rect x="-4" y="-24" width="8" height="48" rx="4" fill="#facc15" />
                  <polygon points="4,-24 22,-16 4,-8" fill="#ef4444" />
                </g>
                <circle r="6" fill="#e2e8f0" />
              </g>
            )}

            {device === 'buzzer' && (
              <g transform="translate(170, 40)">
                <circle
                  r="28"
                  fill={buzzerOn ? '#16a34a' : '#334155'}
                  stroke={buzzerOn ? '#86efac' : '#94a3b8'}
                  strokeWidth="3"
                />
                <text y="7" textAnchor="middle" fontSize="22">
                  {buzzerOn ? '🔊' : '🔇'}
                </text>
              </g>
            )}
          </svg>

          <p className="mt-2 text-center text-sm font-bold text-amber-200">
            {device === 'bulb' &&
              'El bombillo enciende igual en ambos sentidos: no le importa hacia dónde fluya la corriente.'}
            {device === 'motor' &&
              (flipped
                ? '🔄 ¡El motor gira al revés (antihorario)! Al invertir la polaridad, cambia el sentido de la corriente.'
                : '🔁 ¡El motor gira a la derecha (horario)! Toca "Voltear cables" para ver la banderita cambiar de sentido.')}
            {device === 'buzzer' &&
              (buzzerOn
                ? '🔊 ¡BEEEEP! El zumbador suena porque el cable rojo (+) y negro (−) están en su polaridad correcta.'
                : '🔇 ¡Silencio! El zumbador solo permite corriente en un sentido. Toca "Voltear cables" para hacerlo sonar.')}
          </p>
        </div>

        {/* DC vs AC Safety & Chemistry Box */}
        <div className="space-y-3">
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
            <h3 className="font-display text-base font-bold text-sky-950">
              🔋 Corriente Directa / Continua (DC / CC)
            </h3>
            <p className="mt-1 text-sm text-sky-900">
              Es la que producen las <strong>pilas y baterías</strong> mediante una reacción química: acumulan electrones en el polo negativo (−) que fluyen siempre en <strong>una sola dirección</strong> hacia el polo positivo (+). ¡Es segura para nuestros experimentos (1.5V a 9V)!
            </p>
          </div>

          <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4">
            <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-rose-950">
              <ShieldAlert className="h-5 w-5 text-rose-600" aria-hidden="true" />
              ⚡ Corriente Alterna (AC / CA · 120V en casa)
            </h3>
            <p className="mt-1 text-sm text-rose-900">
              Es la que llega a los enchufes de la pared desde generadores con turbinas. Su sentido cambia ida y vuelta muchas veces por segundo y tiene <strong>120 Voltios</strong>: <strong>¡NUNCA se usa para experimentar!</strong>
            </p>
          </div>

          {learnerId === 'gonzalo' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs font-semibold text-indigo-950">
              <strong>Dato de Ingeniero Jefe (FEM):</strong> La <em>Fuerza Electromotriz</em> (FEM) es la energía que da la pila a cada carga eléctrica, y se mide en <strong>Voltios (V)</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 3: CONDUCTORES Y AISLANTES (CONTINUO DE CONDUCTIVIDAD)
   ============================================================ */
const TEST_MATERIALS = [
  { id: 'copper', label: 'Alambre de Cobre', emoji: '🟠', level: 'high' as const, note: '¡Excelente conductor! Luz al 100% (pista súper lisa).' },
  { id: 'key', label: 'Llave Metálica', emoji: '🔑', level: 'high' as const, note: '¡Metal conductor! Deja pasar muy bien la corriente.' },
  { id: 'foil', label: 'Papel Aluminio', emoji: '🪙', level: 'high' as const, note: '¡Conductor! Es una lámina delgada de metal.' },
  { id: 'graphite', label: 'Grafito (Mina de Lápiz)', emoji: '✏️', level: 'medium' as const, note: '¡Luz TENUE! Conduce, pero opone más resistencia que el cobre.' },
  { id: 'wood', label: 'Palito de Madera', emoji: '🪵', level: 'none' as const, note: 'Aislante: bloquea la corriente (pista muy rugosa).' },
  { id: 'rubber', label: 'Borrador de Goma', emoji: '🧽', level: 'none' as const, note: '¡Gran aislante! Por eso forramos cables y pinzas con goma.' },
  { id: 'wool', label: 'Hilo de Lana', emoji: '🧶', level: 'none' as const, note: 'Aislante: no enciende el bombillo.' },
  { id: 'plastic', label: 'Regla de Plástico', emoji: '📏', level: 'none' as const, note: 'Aislante: protege nuestras manos de tocar el metal.' },
];

const Station3Conductors: React.FC<{ learnerId: LearnerId }> = ({ learnerId }) => {
  const [activeMat, setActiveMat] = useState(TEST_MATERIALS[0]);
  const [testedIds, setTestedIds] = useState<string[]>([TEST_MATERIALS[0].id]);

  const items = learnerId === 'tomas' ? TEST_MATERIALS.slice(0, 6) : TEST_MATERIALS;

  const testMaterial = (m: (typeof TEST_MATERIALS)[number]) => {
    setActiveMat(m);
    if (!testedIds.includes(m.id)) setTestedIds([...testedIds, m.id]);
    if (m.level !== 'none') playSuccessChime();
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-3xl bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-2xl font-bold text-slate-900">
                4.5V
              </div>
              <span className="mt-1 text-xs text-slate-300">Batería</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="rounded-2xl border-2 border-dashed border-sky-400 bg-slate-800 px-5 py-3 text-center">
                <div className="text-3xl">{activeMat.emoji}</div>
                <p className="mt-1 text-xs font-extrabold text-sky-200">{activeMat.label}</p>
              </div>
              <span className="mt-1 text-[11px] font-bold text-sky-300">Puente de Prueba</span>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full border-4 transition-all duration-300"
                style={{
                  backgroundColor:
                    activeMat.level === 'high'
                      ? '#fef08a'
                      : activeMat.level === 'medium'
                        ? '#fde68a'
                        : '#334155',
                  borderColor:
                    activeMat.level === 'high'
                      ? '#facc15'
                      : activeMat.level === 'medium'
                        ? '#d97706'
                        : '#64748b',
                  boxShadow:
                    activeMat.level === 'high'
                      ? '0 0 36px rgba(250,204,21,0.85)'
                      : activeMat.level === 'medium'
                        ? '0 0 14px rgba(250,204,21,0.4)'
                        : 'none',
                }}
              >
                <span className="text-3xl">💡</span>
              </div>
              <span className="mt-1 text-xs font-extrabold text-amber-200">
                {activeMat.level === 'high'
                  ? 'Luz Fuerte'
                  : activeMat.level === 'medium'
                    ? 'Luz Tenue'
                    : 'Apagado'}
              </span>
            </div>
          </div>

          <p className="mt-5 text-center text-sm font-bold text-amber-100">{activeMat.note}</p>
        </div>

        <div>
          <p className="mb-2.5 text-sm font-bold text-slate-700">
            Toca un material para probarlo en el circuito ({testedIds.length}/{items.length} probados):
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {items.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => testMaterial(m)}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-3 text-left text-xs font-extrabold transition ${
                  activeMat.id === m.id
                    ? 'border-sky-500 bg-sky-50 text-sky-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950">
            <strong>¿Cómo es un cable por dentro?</strong> Lleva hilos de <strong>cobre conductor</strong> en el centro para transportar la electricidad y una cubierta de <strong>plástico/goma aislante</strong> por fuera para proteger tus manos.
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 4: EL INTERRUPTOR (ANTES VS DESPUÉS DEL BOMBILLO)
   ============================================================ */
const Station4Switch: React.FC<{ learnerId: LearnerId }> = ({ learnerId }) => {
  const [closed, setClosed] = useState(false);
  const [position, setPosition] = useState<'before' | 'after'>('before');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            const next = !closed;
            setClosed(next);
            if (next) playSuccessChime();
          }}
          className={`rounded-2xl px-6 py-3.5 text-base font-extrabold text-white shadow-md transition active:scale-95 ${
            closed ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
        >
          {closed ? '🎚️ Interruptor CERRADO (Prendido) — Tocar para abrir' : '🎚️ Interruptor ABIERTO (Apagado) — Tocar para cerrar'}
        </button>

        {learnerId !== 'tomas' && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPosition('before')}
              className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold ${
                position === 'before'
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              Interruptor ANTES del bombillo
            </button>
            <button
              type="button"
              onClick={() => setPosition('after')}
              className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold ${
                position === 'after'
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              Interruptor DESPUÉS del bombillo
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center rounded-3xl bg-slate-900 p-6 text-white">
        <svg viewBox="0 0 380 180" className="h-44 w-full max-w-md" role="img" aria-label="Circuito con interruptor de clip">
          <rect x="45" y="38" width="290" height="104" rx="20" fill="none" stroke="#64748b" strokeWidth="6" />
          {closed && (
            <rect
              x="45"
              y="38"
              width="290"
              height="104"
              rx="20"
              fill="none"
              stroke="#fde047"
              strokeWidth="4"
              className="animate-electron"
            />
          )}

          {/* Battery left */}
          <rect x="20" y="56" width="50" height="68" rx="10" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.5" />
          <text x="45" y="96" textAnchor="middle" fill="#1e293b" fontWeight="bold" fontSize="13">4.5V</text>

          {/* Bulb right */}
          <circle cx="335" cy="90" r="26" fill={closed ? '#fef08a' : '#334155'} stroke={closed ? '#facc15' : '#94a3b8'} strokeWidth="3" />
          <text x="335" y="97" textAnchor="middle" fontSize="22">💡</text>

          {/* Switch (top = before, bottom = after) */}
          <g transform={`translate(190, ${position === 'before' ? 38 : 142})`}>
            <rect x="-38" y="-14" width="76" height="28" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="-22" cy="0" r="5" fill="#cbd5e1" />
            <circle cx="22" cy="0" r="5" fill="#cbd5e1" />
            <line
              x1="-22"
              y1="0"
              x2="20"
              y2={closed ? '0' : '-20'}
              stroke={closed ? '#4ade80' : '#f87171'}
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <p className="mt-3 text-center text-sm font-bold text-amber-200">
          {closed
            ? '✅ Al cerrar el clip metálico se completa el camino y la electricidad fluye por TODO el circuito.'
            : position === 'after'
              ? '🛑 ¡Mira! Aunque el interruptor esté DESPUÉS del bombillo, al abrirlo se apaga al instante porque todo el circuito es un sistema conectado.'
              : '🛑 El interruptor está abierto: interrumpe el camino y el bombillo no gasta energía.'}
        </p>
      </div>
    </div>
  );
};

/* ============================================================
   CHECKPOINT 1: RETO DE PREDICCIÓN INTERMEDIO (CARTILLA P. 47)
   ============================================================ */
const Checkpoint1Prediction: React.FC<{
  learnerId: LearnerId;
  onFinishScore: (score: number) => void;
}> = ({ learnerId, onFinishScore }) => {
  const [predictions, setPredictions] = useState<Record<string, boolean | null>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [reported, setReported] = useState(false);

  const revealQuestion = (qId: string, correctAnswer: boolean) => {
    setRevealed((prev) => ({ ...prev, [qId]: true }));
    if (predictions[qId] === correctAnswer) {
      playSuccessChime();
    }
  };

  const allRevealed = CHECKPOINT1_QUESTIONS.every((q) => revealed[q.id]);
  const score = CHECKPOINT1_QUESTIONS.filter((q) => revealed[q.id] && predictions[q.id] === q.lightsUp).length;

  useEffect(() => {
    if (allRevealed && !reported) {
      setReported(true);
      onFinishScore(score);
    }
  }, [allRevealed, reported, score, onFinishScore]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-700">
          Primero predice SÍ o NO para cada montaje, luego toca <strong>¡Probar!</strong> para verificar.
        </p>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
          Aciertos: {score} / {CHECKPOINT1_QUESTIONS.length}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CHECKPOINT1_QUESTIONS.map((q) => {
          const picked = predictions[q.id];
          const isRev = Boolean(revealed[q.id]);
          const isCorrect = picked === q.lightsUp;
          return (
            <div
              key={q.id}
              className={`rounded-2xl border-2 p-4 ${
                isRev
                  ? isCorrect
                    ? 'border-emerald-400 bg-emerald-50/50'
                    : 'border-amber-300 bg-amber-50/50'
                  : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <h3 className="font-display text-base font-bold text-slate-900">{q.title}</h3>
              <p className="mt-1 text-xs font-semibold text-slate-600">{q.description}</p>

              {/* Mini visual schematic */}
              <div className="my-3 flex items-center justify-center rounded-xl bg-slate-900 py-3 text-xs font-bold text-white">
                {q.visualType === 'closed-good' && '🔋 ═══ 💡 (rosca + punta) ═══ 🔋'}
                {q.visualType === 'open-switch' && '🔋 ═══ 🎚️(abierto) ═══ 💡 ═══ 🔋'}
                {q.visualType === 'short-same-point' && '🔋 ═══ ambos cables en rosca 💡'}
                {q.visualType === 'wood-insulator' && '🔋 ═══ 🪵(madera) ═══ 💡 ═══ 🔋'}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isRev}
                  onClick={() => setPredictions((p) => ({ ...p, [q.id]: true }))}
                  className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-extrabold ${
                    picked === true
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  💡 SÍ prende
                </button>
                <button
                  type="button"
                  disabled={isRev}
                  onClick={() => setPredictions((p) => ({ ...p, [q.id]: false }))}
                  className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-extrabold ${
                    picked === false
                      ? 'border-rose-500 bg-rose-100 text-rose-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  ❌ NO prende
                </button>
              </div>

              {learnerId === 'gonzalo' && !isRev && picked !== undefined && picked !== null && (
                <div className="mt-3 space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">¿Por qué? (Ingeniero Jefe):</p>
                  {q.reasonChoices.map((rc) => (
                    <button
                      key={rc.id}
                      type="button"
                      onClick={() => setReasons((r) => ({ ...r, [q.id]: rc.id }))}
                      className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                        reasons[q.id] === rc.id
                          ? 'border-sky-500 bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {rc.text}
                    </button>
                  ))}
                </div>
              )}

              {!isRev ? (
                <button
                  type="button"
                  disabled={picked === undefined || picked === null}
                  onClick={() => revealQuestion(q.id, q.lightsUp)}
                  className="mt-3 w-full rounded-xl bg-sky-600 py-2.5 text-sm font-extrabold text-white hover:bg-sky-700 disabled:opacity-40"
                >
                  ⚡ ¡Probar circuito!
                </button>
              ) : (
                <p className="mt-3 rounded-xl bg-white p-2.5 text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                  {isCorrect ? '🎉 ¡Acertaste tu predicción! ' : '🔎 ¡Buen descubrimiento! '}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 5: RESISTENCIAS PROTECTORAS Y TANQUE CAPACITOR
   ============================================================ */
const Station5ResistorCapacitor: React.FC = () => {
  const [voltage, setVoltage] = useState<3 | 4.5 | 9>(9);
  const [resistor, setResistor] = useState<0 | 100 | 330 | 1000>(0);

  // Capacitor interactive tank
  const [capSwitchCharging, setCapSwitchCharging] = useState(true);
  const [capCharge, setCapCharge] = useState(0); // 0..100

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCapCharge((prev) => {
        if (capSwitchCharging) {
          return Math.min(100, prev + 6);
        }
        return Math.max(0, prev - 3.5);
      });
    }, 140);
    return () => window.clearInterval(timer);
  }, [capSwitchCharging]);

  const currentMa = resistor === 0 ? Math.round(((voltage - 1.8) / 18) * 1000) : Math.round(((voltage - 1.8) / resistor) * 1000);
  const ledOverloaded = currentMa > 65;
  const ledBrightness = ledOverloaded ? 1 : Math.min(1, Math.max(0.1, currentMa / 24));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Lab A: Resistor protecting LED */}
      <div className="rounded-3xl border-2 border-amber-200 bg-amber-50/40 p-5">
        <h2 className="font-display text-lg font-bold text-slate-900">
          🧱 1. La Resistencia: El Freno Protector
        </h2>
        <p className="mt-1 text-xs font-semibold text-slate-600">
          Sube el voltaje a 9V y agrega una resistencia para proteger el LED sin que se sobrecargue.
        </p>

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-slate-900 p-5 text-white">
          <div className="flex items-center gap-6">
            <div className="rounded-xl bg-amber-500 px-3 py-2 text-center font-extrabold text-slate-950">
              {voltage}V
            </div>
            <div className="rounded-xl bg-slate-800 px-3 py-2 text-center text-xs font-extrabold text-amber-200 ring-1 ring-amber-400">
              {resistor === 0 ? 'Sin freno (0Ω)' : `Freno ${resistor}Ω`}
            </div>
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-2xl transition ${
                ledOverloaded ? 'animate-shake border-orange-500 bg-orange-500/40' : 'border-rose-400 bg-rose-500'
              }`}
              style={{
                opacity: ledOverloaded ? 1 : 0.35 + ledBrightness * 0.65,
                boxShadow: ledOverloaded
                  ? '0 0 32px rgba(249,115,22,0.9)'
                  : `0 0 ${Math.round(ledBrightness * 28)}px rgba(244,63,94,0.85)`,
              }}
            >
              {ledOverloaded ? <Flame className="h-8 w-8 text-yellow-300" /> : '🔴'}
            </div>
          </div>

          <p className="mt-3 text-center text-xs font-bold text-amber-200">
            {ledOverloaded
              ? `⚠️ ¡Demasiada corriente (${currentMa} mA)! El LED se sobrecalienta. ¡Ponle una resistencia de 330Ω!`
              : `✅ ¡LED seguro y brillante! Corriente controlada: ${currentMa} mA.`}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-bold text-slate-700">Voltaje de la batería:</p>
            <div className="mt-1 flex gap-2">
              {([3, 4.5, 9] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVoltage(v)}
                  className={`flex-1 rounded-xl border-2 py-2 text-xs font-extrabold ${
                    voltage === v ? 'border-amber-500 bg-amber-100 text-amber-950' : 'border-slate-200 bg-white'
                  }`}
                >
                  {v}V
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-700">Resistencia protectora:</p>
            <div className="mt-1 grid grid-cols-4 gap-2">
              {([0, 100, 330, 1000] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setResistor(r);
                    if (r === 330) playSuccessChime();
                  }}
                  className={`rounded-xl border-2 py-2 text-xs font-extrabold ${
                    resistor === r ? 'border-sky-500 bg-sky-100 text-sky-950' : 'border-slate-200 bg-white'
                  }`}
                >
                  {r === 0 ? '0Ω' : r === 1000 ? '1kΩ' : `${r}Ω`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lab B: Capacitor Energy Tank */}
      <div className="rounded-3xl border-2 border-sky-200 bg-sky-50/40 p-5">
        <h2 className="font-display text-lg font-bold text-slate-900">
          🛢️ 2. El Capacitor: Tanque Rápido de Energía
        </h2>
        <p className="mt-1 text-xs font-semibold text-slate-600">
          Llena el capacitor con la pila y luego desconecta la pila para ver cómo el LED sigue prendido con la energía guardada.
        </p>

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-slate-900 p-5 text-white">
          <div className="flex items-end gap-6">
            <div className="flex flex-col items-center">
              <div className="relative h-28 w-16 overflow-hidden rounded-2xl border-2 border-sky-300 bg-slate-800">
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-sky-500 to-cyan-300 transition-all duration-150"
                  style={{ height: `${capCharge}%` }}
                />
                <span className="relative z-10 flex h-full items-center justify-center text-xs font-extrabold text-white drop-shadow">
                  {Math.round(capCharge)}%
                </span>
              </div>
              <span className="mt-1.5 text-xs font-bold text-sky-200">Tanque Capacitor</span>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-emerald-300 bg-emerald-400 text-2xl transition-all"
                style={{
                  opacity: capCharge > 5 ? 0.25 + (capCharge / 100) * 0.75 : 0.15,
                  boxShadow:
                    capCharge > 5
                      ? `0 0 ${Math.round((capCharge / 100) * 32)}px rgba(52,211,153,0.9)`
                      : 'none',
                }}
              >
                💡
              </div>
              <span className="mt-1.5 text-xs font-bold text-emerald-200">
                {capSwitchCharging
                  ? 'Cargando con la pila...'
                  : capCharge > 5
                    ? '¡Brillando sin pila!'
                    : 'Tanque vacío'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCapSwitchCharging((v) => !v)}
          className={`mt-4 w-full rounded-2xl py-3.5 text-sm font-extrabold text-white shadow transition active:scale-95 ${
            capSwitchCharging ? 'bg-amber-600 hover:bg-amber-700' : 'bg-sky-600 hover:bg-sky-700'
          }`}
        >
          {capSwitchCharging
            ? '⚡ Pila CONECTADA (Cargando) — Tocar para DESCONECTAR pila'
            : '🔌 Pila DESCONECTADA (Descargando) — Tocar para CARGAR de nuevo'}
        </button>
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 6: CIRCUITOS EN SERIE (CASA -> COLEGIO -> TIENDA)
   ============================================================ */
const Station6Series: React.FC = () => {
  const [bulbCount, setBulbCount] = useState<1 | 2 | 3>(2);
  const [removedIndex, setRemovedIndex] = useState<number | null>(null);

  const circuitClosed = removedIndex === null;
  const brightness = !circuitClosed ? 0 : bulbCount === 1 ? 1 : bulbCount === 2 ? 0.55 : 0.32;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setBulbCount(n);
                setRemovedIndex(null);
              }}
              className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold ${
                bulbCount === n
                  ? 'border-amber-500 bg-amber-100 text-amber-950'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {n} {n === 1 ? 'Bombillo' : 'Bombillos en Serie'}
            </button>
          ))}
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-900 ring-1 ring-indigo-200">
          Analogía: 🏠 Casa → 🏫 Colegio → 🏪 Tienda (1 solo camino)
        </span>
      </div>

      <div className="rounded-3xl bg-slate-900 p-6 text-white">
        <div className="flex flex-wrap items-center justify-around gap-4">
          <div className="rounded-2xl bg-amber-500 px-4 py-3 text-center font-extrabold text-slate-950">
            🔋 4.5V
          </div>

          {Array.from({ length: bulbCount }).map((_, idx) => {
            const isRemoved = removedIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setRemovedIndex(isRemoved ? null : idx)}
                className="flex flex-col items-center rounded-2xl bg-slate-800 p-4 ring-1 ring-slate-700 transition hover:ring-amber-400"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full border-4 text-2xl transition-all"
                  style={{
                    backgroundColor: isRemoved ? '#1e293b' : circuitClosed ? '#fef08a' : '#334155',
                    borderColor: isRemoved ? '#ef4444' : circuitClosed ? '#facc15' : '#64748b',
                    opacity: isRemoved ? 0.5 : circuitClosed ? 0.3 + brightness * 0.7 : 0.4,
                    boxShadow:
                      circuitClosed && !isRemoved
                        ? `0 0 ${Math.round(brightness * 36)}px rgba(250,204,21,0.9)`
                        : 'none',
                  }}
                >
                  {isRemoved ? '❌' : '💡'}
                </div>
                <span className="mt-2 text-xs font-bold text-amber-200">
                  {isRemoved ? '¡Quitado! (Tocar para poner)' : `Bombillo ${idx + 1} (Tocar para quitar)`}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-center text-sm font-bold text-amber-100">
          {!circuitClosed
            ? '🛑 ¡Se apagaron TODOS! En un circuito en serie hay un único camino: si quitas un bombillo, la corriente no puede continuar.'
            : bulbCount === 1
              ? '💡 Con 1 solo bombillo recibe todos los 4.5V y brilla al máximo (100%).'
              : `💡 Con ${bulbCount} bombillos en serie, todos brillan IGUAL entre sí, pero más suave (${Math.round(
                  brightness * 100
                )}%) porque comparten el voltaje de la pila.`}
        </p>
      </div>
    </div>
  );
};

/* ============================================================
   ESTACIÓN 7: CIRCUITOS EN PARALELO + ILUMINANDO LA CIUDAD
   ============================================================ */
const Station7Parallel: React.FC<{ learnerId: LearnerId }> = ({ learnerId }) => {
  const [branches, setBranches] = useState({ casa: true, colegio: true, parque: true });
  const [mixedSwitch, setMixedSwitch] = useState(true);

  const toggle = (k: keyof typeof branches) => {
    setBranches((b) => ({ ...b, [k]: !b[k] }));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-slate-900 p-6 text-white">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-amber-200">
            🏙️ Misión: Iluminando la Ciudad en Paralelo
          </h2>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-400">
            Cada edificio tiene su propio camino independiente (4.5V completos)
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ['casa', '🏠 Casa', 'Si apagas la luz de tu cuarto...'],
              ['colegio', '🏫 Colegio', '...el colegio sigue iluminado...'],
              ['parque', '🌳 Parque', '...y el parque brilla igual de fuerte!'],
            ] as const
          ).map(([key, label, sub]) => {
            const on = branches[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggle(key)}
                className={`flex flex-col items-center rounded-2xl border-2 p-4 transition ${
                  on
                    ? 'border-amber-400 bg-slate-800 shadow-[0_0_24px_rgba(250,204,21,0.22)]'
                    : 'border-slate-700 bg-slate-800/50'
                }`}
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full border-4 text-2xl"
                  style={{
                    backgroundColor: on ? '#fef08a' : '#334155',
                    borderColor: on ? '#facc15' : '#64748b',
                    boxShadow: on ? '0 0 28px rgba(250,204,21,0.85)' : 'none',
                  }}
                >
                  💡
                </div>
                <p className="mt-2 font-display text-base font-bold">{label}</p>
                <p className="mt-0.5 text-center text-xs text-slate-300">{sub}</p>
                <span className="mt-2 rounded-full bg-slate-700 px-3 py-0.5 text-xs font-extrabold text-amber-200">
                  {on ? 'Prendido (100% brillo)' : 'Desconectado'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {learnerId === 'gonzalo' && (
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-indigo-950">
                ⚡ Bonus Ingeniero Jefe: Circuito Mixto (Guía 06-205)
              </h3>
              <p className="text-xs font-semibold text-indigo-900">
                Un circuito mixto combina un interruptor general en <strong>serie</strong> con ramas en <strong>paralelo</strong> (igual que el breaker principal de una casa).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMixedSwitch((v) => !v)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold text-white ${
                mixedSwitch ? 'bg-indigo-600' : 'bg-rose-600'
              }`}
            >
              Breaker Principal (en serie): {mixedSwitch ? 'CERRADO' : 'ABIERTO'}
            </button>
          </div>
          <p className="mt-2 text-xs font-bold text-indigo-800">
            {mixedSwitch
              ? '✅ Con el breaker principal cerrado, cada habitación en paralelo se controla por separado.'
              : '🛑 Al abrir el breaker principal en serie, se corta la corriente para todas las ramas a la vez.'}
          </p>
        </div>
      )}
    </div>
  );
};

/* ============================================================
   ESTACIÓN 8: MINIJUEGO "¡NO TOCAR!" + ALARMA DE PUERTA DE JULIA
   ============================================================ */
const Station8DesignAndGame: React.FC<{
  learnerId: LearnerId;
  onFinishFinal: (score: number) => void;
}> = ({ learnerId, onFinishFinal }) => {
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'hit' | 'won'>('ready');
  const [hits, setHits] = useState(0);
  const [ringPos, setRingPos] = useState({ x: 36, y: 110 });
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [alarmAnswer, setAlarmAnswer] = useState<string | null>(null);
  const [finalReported, setFinalReported] = useState(false);

  // Path centerline y(x) for x in [36..384]
  const wireY = (x: number) => {
    const t = (x - 36) / 348;
    const amp = learnerId === 'tomas' ? 22 : learnerId === 'manuel' ? 34 : 46;
    const freq = learnerId === 'tomas' ? 2 : learnerId === 'manuel' ? 3 : 4;
    return 110 + Math.sin(t * Math.PI * freq) * amp;
  };

  const tolerance = learnerId === 'tomas' ? 26 : learnerId === 'manuel' ? 20 : 15;

  const pathD = Array.from({ length: 60 }, (_, i) => {
    const x = 36 + (i / 59) * 348;
    const y = wireY(x);
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (gameState !== 'playing' || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 420;
    const y = ((e.clientY - rect.top) / rect.height) * 220;
    const clampedX = Math.max(36, Math.min(384, x));
    const clampedY = Math.max(20, Math.min(200, y));
    setRingPos({ x: clampedX, y: clampedY });

    const dist = Math.abs(clampedY - wireY(clampedX));
    if (dist > tolerance) {
      playPulseBuzzerHit();
      setHits((h) => h + 1);
      setGameState('hit');
      return;
    }
    if (clampedX >= 372) {
      playSuccessChime();
      setGameState('won');
    }
  };

  const handleAlarmPick = (choice: string) => {
    setAlarmAnswer(choice);
    if (choice === 'correct') {
      playSuccessChime();
      if (!finalReported) {
        setFinalReported(true);
        onFinishFinal(hits === 0 ? 100 : 85);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Pulse Game */}
      <div className="rounded-3xl border-2 border-amber-300 bg-slate-900 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-amber-300">
              🎯 Juego de Circuito: "¡NO TOCAR!" (Pulso Firme)
            </h2>
            <p className="text-xs text-slate-300">
              Toca <strong>Empezar</strong> y desliza tu dedo o ratón dentro de la zona segura de izquierda a derecha. ¡Si tocas el borde metálico se cierra el circuito y suena el pito!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRingPos({ x: 36, y: 110 });
              setGameState('playing');
            }}
            className="rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
          >
            {gameState === 'playing' ? 'Reiniciar' : '▶ Empezar reto'}
          </button>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 420 220"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          style={{ touchAction: 'none' }}
          className="mt-4 h-56 w-full cursor-crosshair rounded-2xl bg-slate-950 ring-1 ring-slate-700"
          role="img"
          aria-label="Juego interactivo de pulso firme No Tocar"
        >
          {/* Safe corridor visual */}
          <path
            d={pathD}
            fill="none"
            stroke={gameState === 'hit' ? 'rgba(239,68,68,0.35)' : 'rgba(56,189,248,0.18)'}
            strokeWidth={tolerance * 2}
            strokeLinecap="round"
          />
          {/* Copper wire */}
          <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />

          {/* Start & Goal */}
          <circle cx="36" cy="110" r="14" fill="#10b981" />
          <text x="36" y="114" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">INICIO</text>
          <circle cx="384" cy="110" r="16" fill="#facc15" />
          <text x="384" y="114" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="bold">META</text>

          {/* Metal ring */}
          <circle
            cx={ringPos.x}
            cy={ringPos.y}
            r="13"
            fill="none"
            stroke={gameState === 'hit' ? '#ef4444' : '#38bdf8'}
            strokeWidth="4"
          />
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <span>
            {gameState === 'ready' && '👆 Presiona "Empezar reto" y guía el aro azul hasta la META.'}
            {gameState === 'playing' && '⚡ ¡Pulso firme! Mantén el aro centrado en el alambre.'}
            {gameState === 'hit' && '🔊 ¡BEEEEP! Tocaste el alambre: se cerró el circuito y sonó el zumbador. ¡Inténtalo de nuevo!'}
            {gameState === 'won' && '🏆 ¡LO LOGRASTE SIN CERRAR EL CIRCUITO! Pulso de técnico maestro.'}
          </span>
          <span className="text-xs text-slate-400">Toques: {hits}</span>
        </div>
      </div>

      {/* Final Engineering Challenge: Julia's Door Alarm */}
      <div className="rounded-3xl border-2 border-sky-200 bg-sky-50/60 p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
          <Sparkles className="h-5 w-5 text-sky-600" aria-hidden="true" />
          Reto de Diseño: La Alarma de Puerta
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          Queremos construir una alarma que suene <strong>solo cuando alguien abra la puerta</strong> del cuarto. ¿Qué circuito necesitamos diseñar?
        </p>

        <div className="mt-3 grid gap-2.5">
          {[
            {
              id: 'wrong1',
              text: 'A) Una batería conectada directo al zumbador con un solo cable de lana.',
            },
            {
              id: 'correct',
              text: 'B) Batería + zumbador en polaridad correcta + interruptor de contacto en la puerta que se CIERRA al abrirla.',
            },
            {
              id: 'wrong2',
              text: 'C) Un zumbador sin batería y dos palitos de madera aislantes.',
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleAlarmPick(opt.id)}
              className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${
                alarmAnswer === opt.id
                  ? opt.id === 'correct'
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                    : 'border-rose-400 bg-rose-50 text-rose-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {opt.text}
            </button>
          ))}
        </div>

        {alarmAnswer && (
          <p className="mt-3 rounded-xl bg-white p-3 text-sm font-bold text-slate-800 ring-1 ring-sky-200">
            {alarmAnswer === 'correct'
              ? '🏆 ¡Diseño aprobado por Papapa! Cuando la puerta se abre, el contacto metálico cierra el circuito y el zumbador recibe Corriente Directa en el sentido correcto.'
              : '🔎 Revisa tu diseño: necesitamos energía (batería), cables conductores, polaridad correcta y un interruptor que cierre el camino al abrir la puerta.'}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-2xl bg-amber-50 p-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
        <Zap className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <span>
          <strong>Etimología del Taller:</strong> La palabra <em>tecnología</em> viene del griego{' '}
          <em>técne</em> (oficio, arte o destreza) y <em>logía</em> (estudio). ¡Ya estás aplicando ciencia para crear tecnología real!
        </span>
      </div>
    </div>
  );
};
