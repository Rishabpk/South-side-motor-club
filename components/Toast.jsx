export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-20 max-w-[92vw] -translate-x-1/2 rounded-sm bg-fg px-5 py-3 text-bg">
      {message}
    </div>
  );
}
