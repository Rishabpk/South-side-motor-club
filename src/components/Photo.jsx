// Shows the whole photo at any shape (tall, wide or square). A blurred copy fills the space around it,
// so nothing is cut off and there are no empty bars. The parent needs "relative overflow-hidden".
export default function Photo({ src, alt = "", ...props }) {
  return (
    <>
      <img {...props} src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
      <img {...props} src={src} alt={alt} className="relative h-full w-full object-contain" />
    </>
  );
}
