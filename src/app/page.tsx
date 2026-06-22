import { StampEditor } from "@/features/stamp/components/stamp-editor";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 font-[family-name:var(--font-geist-sans)]">
      <header className="w-full bg-white dark:bg-slate-900 shadow-sm py-4 border-b">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            Stamp Generator
          </h1>
          <p className="text-sm text-slate-500">
            Convert SVG shapes to 3D printable stamps.
          </p>
        </div>
      </header>

      <main className="py-8">
        <StampEditor />
      </main>

      <footer className="w-full bg-white dark:bg-slate-900 py-6 border-t mt-12 text-center text-sm text-slate-500">
        <p>Stamp Generator Project</p>
      </footer>
    </div>
  );
}
