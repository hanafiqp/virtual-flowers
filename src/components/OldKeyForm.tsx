"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Keeps the first version's bouquet keys working (e.g. /for/shark-flower).
export default function OldKeyForm({ label, placeholder, button }: { label: string; placeholder: string; button: string }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  return (
    <form
      className="mt-8 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        const k = key.trim().toLowerCase();
        if (/^[a-z0-9-]{1,40}$/.test(k)) router.push(`/for/${k}`);
      }}
    >
      <label htmlFor="old-key" className="text-xs font-medium text-slate-500">{label}</label>
      <div className="mt-1 flex gap-2">
        <input id="old-key" value={key} onChange={(e) => setKey(e.target.value)} placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-pink-400" />
        <button className="rounded-xl bg-slate-800 px-4 text-sm text-white">{button}</button>
      </div>
    </form>
  );
}
