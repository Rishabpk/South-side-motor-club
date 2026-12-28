import AdminPage from "./AdminPage";

// The admin site: its own page, with no link to it from the public website.
export default function AdminApp() {
  return (
    <div className="min-h-screen bg-[radial-gradient(60%_40%_at_50%_-10%,rgba(229,50,45,.14),transparent_70%)]">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <span className="flex items-center gap-3">
            <span className="leading-none">
              <span className="display block text-lg">SOUTHSIDE</span>
              <span className="mt-1 block text-[9px] font-bold tracking-[0.35em] text-brand">MOTOR CLUB</span>
            </span>
            <span className="rounded-full border border-line bg-card px-3 py-1 text-xs font-bold tracking-widest text-mute">ADMIN</span>
          </span>
          <a href="./" className="rounded-full border border-line px-4 py-2 text-sm font-semibold transition hover:border-brand">View website ↗</a>
        </div>
      </header>
      <main>
        <AdminPage />
      </main>
    </div>
  );
}
