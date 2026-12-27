"use client";
import { useEffect, useState } from "react";

export const KID_COLORS = ["melocoton", "lila", "menta", "cielo", "rosa", "limon"];

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="grip" />
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </div>
  );
}

export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" className={`switch ${on ? "on" : ""}`} onClick={() => onChange(!on)} aria-pressed={on} />;
}

export function EmojiField({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="field">
      <label>Icono</label>
      <div className="emoji-row">
        {options.map((e) => (
          <button type="button" key={e} className={`emoji-opt ${value === e ? "on" : ""}`} onClick={() => onChange(e)}>{e}</button>
        ))}
        <input
          className="input"
          style={{ width: 70, textAlign: "center", fontSize: 22, padding: 6 }}
          value={value}
          onChange={(e) => onChange(Array.from(e.target.value).slice(-2).join(""))}
          aria-label="Otro icono"
        />
      </div>
    </div>
  );
}

export type ConfirmState = { title: string; text?: string; ok: string; danger?: boolean; onOk: () => void } | null;

export function Confirm({ state, onClose }: { state: ConfirmState; onClose: () => void }) {
  return (
    <Sheet open={!!state} onClose={onClose} title={state?.title}>
      {state?.text && <p className="muted" style={{ marginTop: -6, fontWeight: 600 }}>{state.text}</p>}
      <div className="foot">
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className={`btn ${state?.danger ? "danger" : "primary"}`} onClick={() => { state?.onOk(); onClose(); }}>{state?.ok}</button>
      </div>
    </Sheet>
  );
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Selector de mes y año. Guarda la fecha como AAAA-MM-01. */
export function MonthPicker({ value, onChange, optional = false, minYear = 2010 }: { value?: string; onChange: (v: string | undefined) => void; optional?: boolean; minYear?: number }) {
  const now = new Date();
  const curY = now.getFullYear(), curM = now.getMonth() + 1;
  const [y, setY] = useState<number | undefined>(value ? Number(value.slice(0, 4)) : undefined);
  const [m, setM] = useState<number | undefined>(value ? Number(value.slice(5, 7)) : undefined);
  useEffect(() => {
    if (value) { setY(Number(value.slice(0, 4))); setM(Number(value.slice(5, 7))); }
  }, [value]);
  const years: number[] = [];
  for (let i = curY; i >= Math.min(minYear, y ?? curY); i--) years.push(i);
  const emit = (yy?: number, mm?: number) => {
    if (yy === curY && mm && mm > curM) mm = curM; // no permite meses futuros
    setY(yy); setM(mm);
    if (yy && mm) onChange(`${yy}-${String(mm).padStart(2, "0")}-01`);
    else if (optional && !yy && !mm) onChange(undefined);
  };
  const sel = { className: "input", style: { flex: 1 } as React.CSSProperties };
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <select {...sel} value={m ?? ""} onChange={(e) => emit(optional ? y : y ?? curY, e.target.value ? Number(e.target.value) : undefined)} aria-label="Mes">
        {(optional || !m) && <option value="">Mes</option>}
        {MESES.map((n, i) => <option key={n} value={i + 1} disabled={(y ?? curY) === curY && i + 1 > curM}>{n.charAt(0).toUpperCase() + n.slice(1)}</option>)}
      </select>
      <select {...sel} value={y ?? ""} onChange={(e) => emit(e.target.value ? Number(e.target.value) : undefined, m)} aria-label="Año">
        {(optional || !y) && <option value="">Año</option>}
        {years.map((yy) => <option key={yy} value={yy}>{yy}</option>)}
      </select>
    </div>
  );
}
