"use client";

const PROMPTS = [
  "How do I model a doubly-curved surface in Rhino?",
  "Explain Grasshopper data trees with an architectural analogy.",
  "I'll upload a sketch — help me think about a modeling approach.",
  "What's the difference between _Loft and _NetworkSrf?",
];

export default function SuggestedPrompts({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-stone-500 mb-3">Try asking…</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="text-left rounded-md border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-3 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800/60 transition"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
