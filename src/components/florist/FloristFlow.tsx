"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { PhotoBouquet } from "./PhotoBouquet";
import {
  FLOWERS,
  PHOTO_FLOWER_IDS,
  PHOTO_LIMITS,
  PHOTO_RIBBON_IDS,
  PHOTO_WRAP_IDS,
  RIBBONS,
  THEMES,
  THEME_IDS,
  WRAPS,
  type FlowerId,
  type Locale,
  type RibbonId,
  type ThemeId,
  type WrapId,
} from "@/lib/bouquet/catalog";
import { flowersOf, slotStems } from "@/lib/bouquet/photo";
import { generateMessage } from "@/lib/bouquet/messages";
import { visibleText, type BouquetData } from "@/lib/bouquet/schema";
import { makeRng, randomSeed } from "@/lib/rng";
import { DICTS } from "@/i18n/dict";
import { createBouquetAction, updateBouquetAction, type SaveResult } from "@/app/actions";

export interface FloristFlowProps {
  uiLocale: Locale;
  /** Existing photo bouquet when editing. */
  initial?: BouquetData;
  edit?: { slug: string; token: string };
  /** Prefill when replying to a bouquet. */
  prefill?: { to: string; from: string; theme?: ThemeId };
}

const STEPS = 5;

export default function FloristFlow({ uiLocale, initial, edit, prefill }: FloristFlowProps) {
  const t = DICTS[uiLocale];
  const [step, setStep] = useState(0);
  const [wrap, setWrap] = useState<WrapId>(initial?.wrap ?? "kraft");
  const [flowers, setFlowers] = useState<FlowerId[]>(initial ? flowersOf(initial.stems) : []);
  const [ribbon, setRibbon] = useState<RibbonId>(initial?.ribbon ?? "satin-red");
  const [theme, setTheme] = useState<ThemeId>(initial?.theme ?? prefill?.theme ?? "love");
  const [to, setTo] = useState(initial?.recipient ?? prefill?.to ?? "");
  const [msg, setMsg] = useState(initial?.message ?? "");
  const [from, setFrom] = useState(initial?.sender ?? prefill?.from ?? "");
  const [drop, setDrop] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ slug: string; editToken?: string } | null>(null);
  const [rng] = useState(() => makeRng(randomSeed()));
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  // Editing keeps the bouquet's own language; a new bouquet uses the interface language.
  const locale = initial?.locale ?? uiLocale;

  // Move focus to the new step's title so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const stems = useMemo(() => slotStems(flowers), [flowers]);
  const enough = flowers.length >= PHOTO_LIMITS.minStems;
  const canNext = step === 1 ? enough : step === 3 ? visibleText(to).length > 0 && visibleText(msg).length > 0 : true;

  const go = (n: number) => {
    setStep(n);
    setError(null);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addFlower = (id: FlowerId) => {
    if (flowers.length >= PHOTO_LIMITS.maxStems) return;
    setDrop(flowers.length);
    setFlowers([...flowers, id]);
  };
  const removeFlower = (i: number) => {
    setDrop(null);
    setFlowers(flowers.filter((_, k) => k !== i));
    focusAfterRemove.current = i;
  };
  // Keep keyboard focus on the list after a Remove button disappears.
  const focusAfterRemove = useRef<number | null>(null);
  const chips = useRef<HTMLUListElement>(null);
  const count = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const i = focusAfterRemove.current;
    if (i === null) return;
    focusAfterRemove.current = null;
    const buttons = chips.current?.querySelectorAll("button");
    const next = buttons?.[Math.min(i, buttons.length - 1)];
    (next ?? count.current)?.focus();
  }, [flowers]);

  // No greeting in the idea: the card already starts with "Untuk <name>,".
  const idea = () => setMsg(generateMessage(rng, theme, locale, {}, msg));

  const data = (): BouquetData => ({
    style: "photo",
    locale,
    theme,
    recipient: to.trim(),
    sender: from.trim(),
    message: msg.trim(),
    wrap,
    ribbon,
    stems,
  });

  const save = async () => {
    setSaving(true);
    setError(null);
    let res: SaveResult;
    try {
      res = edit ? await updateBouquetAction(edit.slug, edit.token, data()) : await createBouquetAction(data());
    } catch {
      res = { ok: false, error: "server" };
    }
    setSaving(false);
    if (res.ok) setSaved({ slug: res.slug, editToken: res.editToken });
    else setError(res.error === "rate" ? t.errorRate : res.error === "invalid" ? t.errorInvalid : res.error === "auth" ? t.editInvalid : t.errorGeneric);
  };

  const titles = [t.fPaper, t.fFlowers, t.fRibbon, t.fCard, saved ? t.fReady : t.fReady];
  const subs = ["", t.fFlowersHint, "", "", t.fReadyHint];

  return (
    <div ref={top} className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[520px] flex-col items-center px-4">
      <div className="mt-1 text-[13px] font-bold text-[var(--vf-muted)]">{t.stepOf(step + 1)}</div>
      <h1 ref={heading} tabIndex={-1} className="mt-1 text-center text-2xl font-extrabold tracking-tight outline-none">{titles[step]}</h1>
      <p className="mt-1 min-h-[1.3em] text-center text-sm text-[var(--vf-muted)]">{subs[step]}</p>

      {step !== 3 && (
        <div className="vf-stage relative mt-1 aspect-[340/460] w-full">
          <PhotoBouquet
            stems={step >= 1 ? stems : []}
            wrap={wrap}
            ribbon={step >= 2 ? ribbon : null}
            tag={step >= 4 ? DICTS[locale].tagFor(visibleText(to)) : null}
            onStemClick={step === 1 ? removeFlower : undefined}
            dropIndex={step === 1 ? drop : null}
            className="h-full w-full"
            title={t.bouquetAlt}
          />
        </div>
      )}

      <div className="mt-2 flex w-full flex-col items-center gap-3">
        {step === 0 && (
          <Choices
            items={PHOTO_WRAP_IDS.map((id) => ({ id, label: WRAPS[id].label[uiLocale], swatch: <span className="h-[22px] w-[22px] rounded-md bg-[url(/flowers/kraft.webp)] bg-cover shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]" style={{ filter: WRAPS[id].photo?.filter }} /> }))}
            value={wrap}
            onChange={(v) => setWrap(v as WrapId)}
          />
        )}

        {step === 1 && (
          <>
            {flowers.length > 0 && (
              <ul ref={chips} aria-label={t.chosen} className="flex max-w-full flex-wrap justify-center gap-1.5">
                {flowers.map((id, i) => (
                  <li key={i}>
                    <button onClick={() => removeFlower(i)} aria-label={t.removeFlower(FLOWERS[id].label[uiLocale])}
                      className="rounded-full border border-[var(--vf-line)] bg-[#fffdf8] px-2.5 py-1 text-xs text-[var(--vf-ink)]">
                      {FLOWERS[id].label[uiLocale]} <span aria-hidden>×</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Bucket>
              {PHOTO_FLOWER_IDS.map((id) => (
                <button key={id} onClick={() => addFlower(id)} className="w-[72px] flex-none text-xs text-[var(--vf-muted)] active:scale-95" aria-label={`+ ${FLOWERS[id].label[uiLocale]}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={FLOWERS[id].photo!.src} alt="" className="mx-auto mb-0.5 block h-16 w-16 object-contain [filter:drop-shadow(0_3px_3px_rgba(58,36,20,.25))_saturate(.85)]" />
                  {FLOWERS[id].label[uiLocale]}
                </button>
              ))}
            </Bucket>
            <div ref={count} tabIndex={-1} aria-live="polite" className="text-[13px] text-[var(--vf-muted)] outline-none">
              {enough ? t.fStems(flowers.length, PHOTO_LIMITS.maxStems) : t.fStemsMin(flowers.length, PHOTO_LIMITS.minStems)}
            </div>
          </>
        )}

        {step === 2 && (
          <Choices
            items={PHOTO_RIBBON_IDS.map((id) => ({ id, label: RIBBONS[id].label[uiLocale], swatch: <span className="h-[18px] w-[18px] rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)]" style={{ background: RIBBONS[id].color }} /> }))}
            value={ribbon}
            onChange={(v) => setRibbon(v as RibbonId)}
          />
        )}

        {step === 3 && (
          <>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5" role="group" aria-label={t.fOccasion}>
              {THEME_IDS.map((id) => (
                <button key={id} onClick={() => setTheme(id)} aria-pressed={theme === id}
                  className={`rounded-full border px-3 py-1 text-[13px] ${theme === id ? "border-[var(--vf-accent)] bg-white text-[var(--vf-ink)]" : "border-[var(--vf-line)] text-[var(--vf-muted)]"}`}>
                  {THEMES[id].label[uiLocale]}
                </button>
              ))}
            </div>
            <div className="vf-card w-full max-w-[360px]">
              <CardField label={t.fTo} id="to"><input id="to" value={to} maxLength={40} placeholder={t.fToPh} onChange={(e) => setTo(e.target.value)} /></CardField>
              <CardField label={t.fMsg} id="msg"><textarea id="msg" rows={5} value={msg} maxLength={600} placeholder={t.fMsgPh} onChange={(e) => setMsg(e.target.value)} /></CardField>
              <CardField label={t.fFrom} id="from"><input id="from" value={from} maxLength={40} placeholder={t.fFromPh} onChange={(e) => setFrom(e.target.value)} /></CardField>
            </div>
            <button onClick={idea} className="text-[13px] text-[var(--vf-muted)] underline">{t.fIdea}</button>
          </>
        )}

        {step === 4 && !saved && (
          <>
            {error && <p role="alert" className="text-center text-sm text-[var(--vf-accent)]">{error}</p>}
            <button onClick={save} disabled={saving} className="vf-btn">{saving ? t.saving : edit ? t.saveChanges : t.fSave}</button>
          </>
        )}
        {step === 4 && saved && <Saved uiLocale={uiLocale} slug={saved.slug} editToken={saved.editToken} to={to.trim()} />}
      </div>

      {!(step === STEPS - 1 && saved) && (
      <nav className="vf-nav mt-auto flex w-full items-center justify-between px-1 pb-4 pt-4">
        <button onClick={() => go(step - 1)} className={`px-1 py-2.5 font-bold text-[var(--vf-muted)] ${step === 0 || saved ? "invisible" : ""}`}>{t.fBack}</button>
        {step < STEPS - 1 && (
          <button onClick={() => canNext && go(step + 1)} disabled={!canNext} className="vf-btn">{t.fNext}</button>
        )}
      </nav>
      )}
      <a href="/credits" className="pb-5 text-xs text-[var(--vf-muted)] underline">{t.credits}</a>
    </div>
  );
}

// Horizontal flower bucket; a fade on the right hints at more, and goes away at the end.
function Bucket({ children }: { children: React.ReactNode }) {
  const [atEnd, setAtEnd] = useState(false);
  return (
    <div className="relative max-w-full">
      <div
        onScroll={(e) => { const el = e.currentTarget; setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); }}
        className="vf-bucket flex max-w-full gap-2 overflow-x-auto rounded-[18px] bg-[var(--vf-panel)] px-2 pb-2.5 pt-2 shadow-[0_8px_24px_-16px_rgba(60,40,20,.4)]"
      >
        {children}
      </div>
      {!atEnd && <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-[18px] bg-gradient-to-l from-[#f3ece2] to-transparent" />}
    </div>
  );
}

function Choices({ items, value, onChange }: { items: { id: string; label: string; swatch?: React.ReactNode }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-[var(--vf-panel)] p-1.5 shadow-[0_8px_24px_-16px_rgba(60,40,20,.4)]">
      {items.map((it) => (
        <button key={it.id} onClick={() => onChange(it.id)} aria-pressed={value === it.id}
          className={`flex items-center gap-2 rounded-xl border-[1.5px] px-3 py-2 text-sm ${value === it.id ? "border-[var(--vf-accent)] bg-white text-[var(--vf-ink)]" : "border-transparent text-[var(--vf-muted)]"}`}>
          {it.swatch}
          {it.label}
        </button>
      ))}
    </div>
  );
}

function CardField({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="mt-2 first:mt-0">
      <label htmlFor={id} className="block text-xs font-bold text-[var(--vf-muted)]">{label}</label>
      {children}
    </div>
  );
}

function Saved({ uiLocale, slug, editToken, to }: { uiLocale: Locale; slug: string; editToken?: string; to: string }) {
  const t = DICTS[uiLocale];
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const share = `${origin}/b/${slug}`;
  const editUrl = editToken ? `${origin}/b/${slug}/edit#t=${editToken}` : null;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${t.shareText(to)}\n${share}`)}`;
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-3">
      <CopyRow label={t.shareLink} value={share} uiLocale={uiLocale} />
      {editUrl && (
        <>
          <CopyRow label={t.editLink} value={editUrl} uiLocale={uiLocale} />
          <p className="rounded-xl bg-[#f6ead2] p-3 text-xs text-[#7a5a2a]">{t.editWarn}</p>
        </>
      )}
      <div className="grid grid-cols-2 gap-2">
        <a href={wa} target="_blank" rel="noopener noreferrer" className="vf-btn text-center">{t.shareWa}</a>
        <Link href={`/b/${slug}`} className="vf-btn-soft text-center">{t.fPreview}</Link>
      </div>
    </div>
  );
}

function CopyRow({ label, value, uiLocale }: { label: string; value: string; uiLocale: Locale }) {
  const t = DICTS[uiLocale];
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="mb-1 text-xs font-bold text-[var(--vf-muted)]">{label}</div>
      <div className="flex gap-1.5">
        <input readOnly value={value} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-xl border-[1.5px] border-[var(--vf-line)] bg-[#fffdf8] px-2.5 py-2 text-sm" />
        <button
          onClick={async () => {
            try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* field is selectable */ }
          }}
          className="flex items-center gap-1 rounded-xl bg-[var(--vf-ink)] px-3 text-sm font-bold text-white">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? t.copied : t.copy}
        </button>
      </div>
    </div>
  );
}
