import AdminPage from "./AdminPage";

// The admin site: its own page, with no link to it from the public website.
export default function AdminApp() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 font-medium">
        <span className="display text-lg">
          SOUTHSIDE <span className="font-sans text-sm font-bold tracking-normal text-mute [font-stretch:100%]">ADMIN</span>
        </span>
        <a href="./" className="underline hover:text-brand">View website ↗</a>
      </header>
      <main>
        <AdminPage />
      </main>
    </>
  );
}
