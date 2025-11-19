// src/components/dashboard/dashboard-shell.tsx

type DashboardShellProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function DashboardShell({
  title,
  description,
  children,
}: DashboardShellProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {description && (
              <p className="mt-1 text-sm text-slate-400">{description}</p>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
              v0.1 · Ambiente de desenvolvimento
            </span>
          </div>
        </header>

        {/* Conteúdo da página */}
        {children}
      </div>
    </main>
  );
}
