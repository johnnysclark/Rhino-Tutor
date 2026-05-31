import Chat from "@/components/Chat";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-950/70 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <h1 className="text-base font-semibold tracking-tight">Rhino Tutor</h1>
          <span className="text-xs text-stone-500">Rhino3D + Grasshopper</span>
        </div>
      </header>
      <Chat />
    </main>
  );
}
