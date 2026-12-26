"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { Copy, Check, Dices, Sparkles, Trash2, ArrowUpToLine, CopyPlus, Wand2, Send, Eraser } from "lucide-react";
import { BouquetView, VIEW_H, VIEW_W } from "@/components/bouquet/BouquetView";
import { FlowerHead } from "@/components/bouquet/FlowerHead";
import { autoArrange, surprise } from "@/lib/bouquet/arrange";
import { generateMessage } from "@/lib/bouquet/messages";
import { makeRng, randomSeed } from "@/lib/rng";
import {
  FLOWERS,
  FLOWER_IDS,
  LIMITS,
  RIBBONS,
  RIBBON_IDS,
  THEMES,
  THEME_IDS,
  WRAPS,
  WRAP_IDS,
  type FlowerId,
  type Locale,
} from "@/lib/bouquet/catalog";
import type { BouquetData, Stem } from "@/lib/bouquet/schema";
import { DICTS } from "@/i18n/dict";
import { createBouquetAction, updateBouquetAction, type SaveResult } from "@/app/actions";

type Action =
  | { type: "set"; patch: Partial<BouquetData> }
  | { type: "replace"; data: BouquetData }
  | { type: "stem"; index: number; patch: Partial<Stem> }
  | { type: "add"; stem: Stem }
  | { type: "remove"; index: number };

function reducer(state: BouquetData, a: Action): BouquetData {
  switch (a.type) {
    case "set":
      return { ...state, ...a.patch };
    case "replace":
      return a.data;
    case "stem":
      return { ...state, stems: state.stems.map((s, i) => (i === a.index ? { ...s, ...a.patch } : s)) };
    case "add":
      return { ...state, stems: [...state.stems, a.stem] };
    case "remove":
      return { ...state, stems: state.stems.filter((_, i) => i !== a.index) };
  }
}

const topZ = (stems: readonly Stem[]) => stems.reduce((m, s) => Math.max(m, s.z), 0) + 1;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export interface EditorProps {
  uiLocale: Locale;
  initial: BouquetData;
  /** Set when editing an existing bouquet. */
  edit?: { slug: string; token: string };
}

type Tab = "flowers" | "wrap" | "message";

export default function Editor({ uiLocale, initial, edit }: EditorProps) {
  const t = DICTS[uiLocale];
  const [b, dispatch] = useReducer(reducer, initial);
  const [tab, setTab] = useState<Tab>("flowers");
  const [selected, setSelected] = useState<number | null>(null);
  const [pickColor, setPickColor] = useState<Partial<Record<FlowerId, string>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ slug: string; editToken?: string } | null>(null);
  const svgWrap = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; dx: number; dy: number; id: number } | null>(null);
  // Seeded once per editor; used by Surprise me, auto-arrange and new stems.
  const [rngFn] = useState(() => makeRng(randomSeed()));
  const rng = useRef(rngFn);

  const sel = selected !== null ? b.stems[selected] : undefined;

  // ---- dragging -------------------------------------------------------------
  const toCanvas = useCallback((clientX: number, clientY: number) => {
    const svg = svgWrap.current?.querySelector("svg");
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return { x: (clientX - r.left) / r.width, y: (clientY - r.top) / r.height };
  }, []);

  const onStemPointerDown = (index: number, e: ReactPointerEvent<SVGGElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const p = toCanvas(e.clientX, e.clientY);
    const s = b.stems[index];
    drag.current = { index, dx: s.x - p.x, dy: s.y - p.y, id: e.pointerId };
    svgWrap.current?.setPointerCapture(e.pointerId);
    setSelected(index);
    if (s.z < topZ(b.stems) - 1) dispatch({ type: "stem", index, patch: { z: topZ(b.stems) } });
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const p = toCanvas(e.clientX, e.clientY);
    dispatch({ type: "stem", index: d.index, patch: { x: clamp(p.x + d.dx, 0.03, 0.97), y: clamp(p.y + d.dy, 0.03, 0.97) } });
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) {
      drag.current = null;
      svgWrap.current?.releasePointerCapture(e.pointerId);
    }
  };

  // Arrow keys nudge, Delete removes the selected stem.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected === null || (e.target as HTMLElement)?.closest("input,textarea,select")) return;
      const s = b.stems[selected];
      if (!s) return;
      const step = e.shiftKey ? 0.05 : 0.01;
      const moves: Record<string, Partial<Stem>> = {
        ArrowLeft: { x: clamp(s.x - step, 0.03, 0.97) },
        ArrowRight: { x: clamp(s.x + step, 0.03, 0.97) },
        ArrowUp: { y: clamp(s.y - step, 0.03, 0.97) },
        ArrowDown: { y: clamp(s.y + step, 0.03, 0.97) },
      };
      if (moves[e.key]) {
        e.preventDefault();
        dispatch({ type: "stem", index: selected, patch: moves[e.key] });
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        dispatch({ type: "remove", index: selected });
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, b.stems]);

  // ---- actions --------------------------------------------------------------
  const addFlower = (flowerId: FlowerId) => {
    if (b.stems.length >= LIMITS.maxStems) {
      setError(t.maxStems(LIMITS.maxStems));
      return;
    }
    setError(null);
    const r = rng.current;
    const filler = FLOWERS[flowerId].filler;
    const stem: Stem = {
      flowerId,
      color: pickColor[flowerId] ?? FLOWERS[flowerId].colors[0],
      x: Math.round((0.5 + (r() - 0.5) * 0.4) * 1e4) / 1e4,
      y: Math.round((0.38 + (r() - 0.5) * 0.25) * 1e4) / 1e4,
      rot: Math.round((r() - 0.5) * 30),
      scale: filler ? 0.95 : 1.1,
      // Fillers go behind; new focal flowers go on top.
      z: filler ? 0 : topZ(b.stems),
    };
    dispatch({ type: "add", stem });
    setSelected(b.stems.length);
  };

  const arrange = () => {
    dispatch({ type: "set", patch: { stems: autoArrange(b.stems, rng.current) } });
    setSelected(null);
  };

  const doSurprise = () => {
    const next = surprise(rng.current, b.locale, { recipient: b.recipient, sender: b.sender });
    dispatch({ type: "replace", data: next });
    setSelected(null);
  };

  const writeMessage = () => {
    dispatch({
      type: "set",
      patch: { message: generateMessage(rng.current, b.theme, b.locale, { recipient: b.recipient }, b.message) },
    });
  };

  const save = async () => {
    if (!b.stems.length) {
      setError(t.needStem);
      return;
    }
    setSaving(true);
    setError(null);
    let res: SaveResult;
    try {
      res = edit ? await updateBouquetAction(edit.slug, edit.token, b) : await createBouquetAction(b);
    } catch {
      res = { ok: false, error: "server" };
    }
    setSaving(false);
    if (res.ok) {
      setDone({ slug: res.slug, editToken: res.editToken });
      if (res.editToken) rememberBouquet(res.slug, res.editToken, b.recipient);
    } else {
      setError(res.error === "rate" ? t.errorRate : res.error === "invalid" ? t.errorInvalid : res.error === "auth" ? t.editInvalid : t.errorGeneric);
    }
  };

  if (done) return <Done uiLocale={uiLocale} slug={done.slug} editToken={done.editToken} recipient={b.recipient} onAgain={() => setDone(null)} edited={!!edit} />;

  // ---- UI -------------------------------------------------------------------
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pb-28 pt-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:pb-10">
      {/* Canvas */}
      {/* Sticky on phones so the canvas stays visible while picking flowers below */}
      <section className="sticky top-0 z-10 -mx-4 flex flex-col items-center gap-2 bg-pink-50/90 px-4 pb-2 pt-2 backdrop-blur lg:top-4 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div className="flex w-full max-w-[460px] flex-wrap items-center justify-center gap-2">
          <ToolButton onClick={doSurprise} icon={<Dices className="h-4 w-4" />} label={t.surprise} primary />
          <ToolButton onClick={arrange} icon={<Sparkles className="h-4 w-4" />} label={t.arrange} disabled={!b.stems.length} />
          <ToolButton onClick={() => { dispatch({ type: "set", patch: { stems: [] } }); setSelected(null); }} icon={<Eraser className="h-4 w-4" />} label={t.clear} disabled={!b.stems.length} iconOnlyOnPhone />
        </div>

        <div
          ref={svgWrap}
          className="relative h-[38dvh] max-h-[560px] touch-none select-none rounded-3xl shadow-xl ring-1 ring-black/5 lg:h-auto lg:max-h-none lg:w-full lg:max-w-[460px]"
          style={{ background: THEMES[b.theme].background, aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerDown={() => setSelected(null)}
        >
          <BouquetView stems={b.stems} wrap={b.wrap} ribbon={b.ribbon} selected={selected} onStemPointerDown={onStemPointerDown} className="h-full w-full" />
          {!b.stems.length && (
            <p className="pointer-events-none absolute inset-x-6 top-1/3 text-center text-sm text-slate-500">{t.addHint}</p>
          )}
          <span className="pointer-events-none absolute bottom-2 right-3 rounded-full bg-white/70 px-2 py-0.5 text-xs text-slate-600">
            {t.stems(b.stems.length, LIMITS.maxStems)}
          </span>
        </div>

      </section>

      {/* Panel */}
      <section className="rounded-3xl bg-white/85 p-4 shadow-xl ring-1 ring-black/5 backdrop-blur">
        {/* Selected stem controls */}
        {sel && selected !== null && (
          <div className="mb-4 rounded-2xl bg-pink-50/70 p-3 ring-1 ring-pink-100">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t.selected}: {FLOWERS[sel.flowerId].label[uiLocale]}
              </span>
              <div className="flex gap-1">
                <IconBtn label={t.toFront} onClick={() => dispatch({ type: "stem", index: selected, patch: { z: topZ(b.stems) } })}><ArrowUpToLine className="h-4 w-4" /></IconBtn>
                <IconBtn label={t.duplicate} onClick={() => b.stems.length < LIMITS.maxStems && (dispatch({ type: "add", stem: { ...sel, x: clamp(sel.x + 0.06, 0.03, 0.97), y: clamp(sel.y + 0.03, 0.03, 0.97), z: topZ(b.stems) } }), setSelected(b.stems.length))}><CopyPlus className="h-4 w-4" /></IconBtn>
                <IconBtn label={t.remove} onClick={() => { dispatch({ type: "remove", index: selected }); setSelected(null); }}><Trash2 className="h-4 w-4 text-rose-600" /></IconBtn>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-slate-600">
                {t.size}
                <input data-compact type="range" min={0.5} max={1.6} step={0.01} value={sel.scale} className="w-full accent-pink-500"
                  onChange={(e) => dispatch({ type: "stem", index: selected, patch: { scale: Number(e.target.value) } })} />
              </label>
              <label className="text-xs text-slate-600">
                {t.rotate}
                <input data-compact type="range" min={-180} max={180} step={1} value={sel.rot} className="w-full accent-pink-500"
                  onChange={(e) => dispatch({ type: "stem", index: selected, patch: { rot: Number(e.target.value) } })} />
              </label>
            </div>
            <Swatches colors={FLOWERS[sel.flowerId].colors} value={sel.color} label={t.color}
              onChange={(c) => dispatch({ type: "stem", index: selected, patch: { color: c } })} />
          </div>
        )}
        <div role="tablist" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
          {(["flowers", "wrap", "message"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${tab === k ? "bg-white text-pink-600 shadow" : "text-slate-600 hover:text-slate-900"}`}>
              {k === "flowers" ? t.tabFlowers : k === "wrap" ? t.tabWrap : t.tabMessage}
            </button>
          ))}
        </div>

        {tab === "flowers" && (
          <div>
            <p className="mb-3 text-sm text-slate-500">{t.addHint}</p>
            <div className="grid grid-cols-3 gap-2">
              {FLOWER_IDS.map((id) => {
                const color = pickColor[id] ?? FLOWERS[id].colors[0];
                return (
                  <div key={id} className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2">
                    <button onClick={() => addFlower(id)} className="flex w-full flex-col items-center rounded-xl p-1 hover:bg-pink-50 active:scale-95"
                      aria-label={`+ ${FLOWERS[id].label[uiLocale]}`}>
                      <svg viewBox="-55 -55 110 110" className="h-14 w-14" aria-hidden><FlowerHead flowerId={id} color={color} /></svg>
                      <span className="mt-1 text-center text-xs text-slate-700">{FLOWERS[id].label[uiLocale]}</span>
                    </button>
                    <div className="mt-1 flex flex-wrap justify-center gap-1">
                      {FLOWERS[id].colors.map((c) => (
                        <button key={c} data-compact aria-label={`${t.color} ${c}`} onClick={() => setPickColor((p) => ({ ...p, [id]: c }))}
                          className={`h-6 w-6 rounded-full border ${color === c ? "ring-2 ring-pink-500 ring-offset-1" : "border-slate-300"}`}
                          style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "wrap" && (
          <div className="space-y-5">
            <Field label={t.theme}>
              <div className="grid grid-cols-2 gap-2">
                {THEME_IDS.map((id) => (
                  <button key={id} onClick={() => dispatch({ type: "set", patch: { theme: id } })}
                    className={`rounded-xl border px-3 py-2 text-left text-sm ${b.theme === id ? "border-pink-500 bg-pink-50 text-pink-700" : "border-slate-200 bg-white text-slate-700 hover:border-pink-300"}`}>
                    <span className="mr-1">{THEMES[id].emoji}</span>{THEMES[id].label[uiLocale]}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t.wrapPaper}>
              <div className="flex flex-wrap gap-2">
                {WRAP_IDS.map((id) => (
                  <button key={id} onClick={() => dispatch({ type: "set", patch: { wrap: id } })} title={WRAPS[id].label[uiLocale]}
                    aria-label={WRAPS[id].label[uiLocale]}
                    className={`h-10 w-10 rounded-xl border-2 ${b.wrap === id ? "border-pink-500" : "border-white shadow"}`}
                    style={{ background: `linear-gradient(135deg, ${WRAPS[id].paper} 50%, ${WRAPS[id].shade} 50%)` }} />
                ))}
              </div>
            </Field>
            <Field label={t.ribbon}>
              <div className="flex flex-wrap gap-2">
                {RIBBON_IDS.map((id) => (
                  <button key={id} onClick={() => dispatch({ type: "set", patch: { ribbon: id } })} title={RIBBONS[id].label[uiLocale]}
                    aria-label={RIBBONS[id].label[uiLocale]}
                    className={`h-10 w-10 rounded-full border-2 ${b.ribbon === id ? "border-pink-500" : "border-white shadow"}`}
                    style={{ background: RIBBONS[id].color }} />
                ))}
              </div>
            </Field>
          </div>
        )}

        {tab === "message" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.recipient}>
                <input value={b.recipient} maxLength={LIMITS.name} placeholder={t.recipientPh}
                  onChange={(e) => dispatch({ type: "set", patch: { recipient: e.target.value } })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-pink-400" />
              </Field>
              <Field label={t.sender}>
                <input value={b.sender} maxLength={LIMITS.name} placeholder={t.senderPh}
                  onChange={(e) => dispatch({ type: "set", patch: { sender: e.target.value } })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-pink-400" />
              </Field>
            </div>
            <Field label={t.messageLang}>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(["id", "en"] as const).map((l) => (
                  <button key={l} onClick={() => dispatch({ type: "set", patch: { locale: l } })}
                    className={`rounded-lg px-3 py-1 text-sm ${b.locale === l ? "bg-white text-pink-600 shadow" : "text-slate-600"}`}>
                    {l === "id" ? "Indonesia" : "English"}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t.message}>
              <textarea value={b.message} maxLength={LIMITS.message} rows={7} placeholder={t.messagePh}
                onChange={(e) => dispatch({ type: "set", patch: { message: e.target.value } })}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm leading-relaxed outline-none focus:border-pink-400" />
              <div className="mt-1 flex items-center justify-between">
                <button onClick={writeMessage} className="inline-flex items-center gap-1 rounded-lg bg-pink-50 px-3 py-1.5 text-sm font-medium text-pink-700 hover:bg-pink-100">
                  <Wand2 className="h-4 w-4" /> {t.generate} ({THEMES[b.theme].emoji})
                </button>
                <span className="text-xs text-slate-400">{b.message.length}/{LIMITS.message}</span>
              </div>
            </Field>
          </div>
        )}

      </section>

    {/* Save: fixed to the bottom on phones. Kept outside the panel: its
        backdrop-blur would otherwise become the containing block for "fixed". */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/95 p-3 backdrop-blur lg:static lg:col-start-2 lg:-mt-2 lg:border-0 lg:bg-transparent lg:p-0">
        {error && <p role="alert" className="mb-2 text-center text-sm text-rose-600">{error}</p>}
        <button onClick={save} disabled={saving}
          className="mx-auto flex w-full max-w-md items-center justify-center gap-2 rounded-2xl bg-pink-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-pink-700 disabled:opacity-60">
          <Send className="h-4 w-4" /> {saving ? t.saving : edit ? t.saveChanges : t.save}
        </button>
      </div>
    </div>
  );
}

// ---- small pieces -----------------------------------------------------------

function ToolButton({ onClick, icon, label, primary, disabled, iconOnlyOnPhone }: { onClick: () => void; icon: React.ReactNode; label: string; primary?: boolean; disabled?: boolean; iconOnlyOnPhone?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} title={label} aria-label={label}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm shadow-sm transition active:scale-95 disabled:opacity-40 ${primary ? "bg-gradient-to-r from-pink-500 to-violet-500 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-pink-300"}`}>
      {icon}<span className={iconOnlyOnPhone ? "hidden sm:inline" : undefined}>{label}</span>
    </button>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      {children}
    </div>
  );
}

function Swatches({ colors, value, onChange, label }: { colors: readonly string[]; value: string; onChange: (c: string) => void; label: string }) {
  return (
    <div className="mt-2 flex items-center gap-2">
      <span className="text-xs text-slate-600">{label}</span>
      {colors.map((c) => (
        <button key={c} data-compact aria-label={`${label} ${c}`} onClick={() => onChange(c)}
          className={`h-7 w-7 rounded-full border ${value === c ? "ring-2 ring-pink-500 ring-offset-1" : "border-slate-300"}`}
          style={{ background: c }} />
      ))}
    </div>
  );
}

// Keeps the creator's edit links in this browser, so they can find them again.
function rememberBouquet(slug: string, token: string, recipient: string) {
  try {
    const key = "vf_my_bouquets";
    const list = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown[];
    list.unshift({ slug, token, recipient, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Storage blocked (private mode): the link on screen is still the source of truth.
  }
}

function Done({ uiLocale, slug, editToken, recipient, onAgain, edited }: { uiLocale: Locale; slug: string; editToken?: string; recipient: string; onAgain: () => void; edited: boolean }) {
  const t = DICTS[uiLocale];
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${origin}/b/${slug}`;
  const editUrl = editToken ? `${origin}/b/${slug}/edit#t=${editToken}` : null;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${t.shareText(recipient)}\n${shareUrl}`)}`;

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5">
        <h1 className="mb-5 text-center text-2xl font-bold text-slate-800">{t.doneTitle}</h1>
        <CopyField label={t.shareLink} value={shareUrl} uiLocale={uiLocale} />
        {editUrl && (
          <div className="mt-4">
            <CopyField label={t.editLink} value={editUrl} uiLocale={uiLocale} />
            <p className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{t.editWarn}</p>
          </div>
        )}
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-2xl bg-emerald-500 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-600">{t.shareWa}</a>
          <Link href={`/b/${slug}`} className="rounded-2xl bg-pink-600 px-4 py-3 text-center font-semibold text-white hover:bg-pink-700">{t.view}</Link>
        </div>
        {!edited && (
          <button onClick={onAgain} className="mt-3 w-full rounded-2xl px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">{t.makeAnother}</button>
        )}
      </div>
    </div>
  );
}

function CopyField({ label, value, uiLocale }: { label: string; value: string; uiLocale: Locale }) {
  const t = DICTS[uiLocale];
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="mb-1 text-xs font-semibold text-slate-500">{label}</div>
      <div className="flex gap-2">
        <input readOnly value={value} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700" />
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              /* clipboard blocked: the field is selectable */
            }
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 text-sm text-white">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? t.copied : t.copy}
        </button>
      </div>
    </div>
  );
}
