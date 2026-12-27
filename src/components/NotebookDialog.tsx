import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Plus, X } from 'lucide-react';
import { FAMILY_PROFILES } from '../data/family';
import { useFamilyPortal } from '../lib/store';
import type { LearnerId } from '../types';

interface NotebookDialogProps {
  open: boolean;
  onClose: () => void;
  learnerId: LearnerId;
  defaultStationId?: string;
  defaultCircuitSummary?: string;
}

export const NotebookDialog: React.FC<NotebookDialogProps> = ({
  open,
  onClose,
  learnerId,
  defaultStationId = 'sandbox',
  defaultCircuitSummary = '',
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const { notebookEntries, addNotebookEntry } = useFamilyPortal();

  const [showForm, setShowForm] = useState(Boolean(defaultCircuitSummary));
  const [title, setTitle] = useState('');
  const [prediction, setPrediction] = useState('');
  const [outcome, setOutcome] = useState<'worked' | 'did_not_work'>('worked');
  const [reflection, setReflection] = useState('');
  const [saving, setSaving] = useState(false);

  const profile = FAMILY_PROFILES[learnerId];
  const entries = notebookEntries.filter((e) => e.learnerId === learnerId);
  const workedEntries = entries.filter((e) => e.outcome === 'worked');
  const failedEntries = entries.filter((e) => e.outcome === 'did_not_work');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (defaultCircuitSummary) {
      setShowForm(true);
    }
  }, [defaultCircuitSummary]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reflection.trim()) return;
    setSaving(true);
    try {
      const ok = await addNotebookEntry({
        learnerId,
        stationId: defaultStationId,
        title: title.trim(),
        prediction: prediction.trim() || 'Hice una prueba en el taller.',
        outcome,
        reflection: reflection.trim(),
        circuitSummary: defaultCircuitSummary || 'Experimento registrado desde el cuaderno.',
      });
      if (ok) {
        setTitle('');
        setPrediction('');
        setReflection('');
        setShowForm(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="notebook-dialog-title"
      onClose={onClose}
      className="w-full"
    >
      <div className="flex max-h-[88dvh] flex-col overflow-hidden rounded-3xl bg-white">
        <div className="flex items-center justify-between border-b border-amber-200 bg-amber-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-amber-700" aria-hidden="true" />
            <div>
              <h1 id="notebook-dialog-title" className="font-display text-xl font-bold text-slate-900">
                Cuaderno de Científico de {profile.name}
              </h1>
              <p className="text-xs font-semibold text-slate-600">
                ¡Guardamos tanto lo que prendió como lo que NO prendió para aprender de cada prueba!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl bg-white p-2 text-slate-600 ring-1 ring-amber-200 hover:bg-amber-100"
            aria-label="Cerrar cuaderno de científico"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-bold text-slate-700">
              {entries.length} registros guardados
            </p>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{showForm ? 'Ver mis registros' : 'Anotar descubrimiento'}</span>
            </button>
          </div>

          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <label htmlFor="nb-title" className="block text-sm font-bold text-slate-800">
                  Nombre del experimento
                </label>
                <input
                  id="nb-title"
                  type="text"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Mi primer circuito con interruptor"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="nb-pred" className="block text-sm font-bold text-slate-800">
                  Yo pensaba que... (Predicción)
                </label>
                <input
                  id="nb-pred"
                  type="text"
                  maxLength={240}
                  value={prediction}
                  onChange={(e) => setPrediction(e.target.value)}
                  placeholder="Ej: Pensé que con un solo cable iba a prender"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-bold text-slate-800">¿Qué pasó al probar?</legend>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-emerald-200 bg-white p-3 text-sm font-bold text-emerald-800 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50">
                    <input
                      type="radio"
                      name="outcome"
                      value="worked"
                      checked={outcome === 'worked'}
                      onChange={() => setOutcome('worked')}
                    />
                    <span>💡 ¡Funcionó!</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-amber-200 bg-white p-3 text-sm font-bold text-amber-900 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50">
                    <input
                      type="radio"
                      name="outcome"
                      value="did_not_work"
                      checked={outcome === 'did_not_work'}
                      onChange={() => setOutcome('did_not_work')}
                    />
                    <span>🔎 No prendió (pista)</span>
                  </label>
                </div>
              </fieldset>

              <div>
                <label htmlFor="nb-refl" className="block text-sm font-bold text-slate-800">
                  Y al probar me di cuenta de... (Conclusión)
                </label>
                <textarea
                  id="nb-refl"
                  required
                  rows={3}
                  maxLength={320}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Ej: Necesita dos cables formando un circuito cerrado"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              {defaultCircuitSummary && (
                <p className="rounded-xl bg-white px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
                  <strong>Montaje actual:</strong> {defaultCircuitSummary}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-2xl bg-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-amber-600 disabled:opacity-60"
              >
                {saving ? 'Guardando en el cuaderno...' : 'Guardar en mi Cuaderno de Científico'}
              </button>
            </form>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  ¡Sí funcionó! ({workedEntries.length})
                </h2>
                {workedEntries.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Aún no hay montajes aquí. ¡Guarda tu primer circuito encendido!
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {workedEntries.map((item) => (
                      <li key={item.id} className="rounded-xl bg-white p-3 text-xs shadow-sm ring-1 ring-emerald-100">
                        <p className="font-extrabold text-slate-900">{item.title}</p>
                        <p className="mt-1 text-slate-600">
                          <strong>Descubrí:</strong> {item.reflection}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
                <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-amber-950">
                  <HelpCircle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                  No prendió — para investigar ({failedEntries.length})
                </h2>
                {failedEntries.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Los intentos que no encienden son oro puro para aprender por qué falló un circuito.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {failedEntries.map((item) => (
                      <li key={item.id} className="rounded-xl bg-white p-3 text-xs shadow-sm ring-1 ring-amber-100">
                        <p className="font-extrabold text-slate-900">{item.title}</p>
                        <p className="mt-1 text-slate-600">
                          <strong>Descubrí:</strong> {item.reflection}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};
