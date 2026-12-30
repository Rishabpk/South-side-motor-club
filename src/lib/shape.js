import { useState } from "react";

// Picture cards take the shape of their photo. This reads that shape once the photo loads.
export function useShape() {
  const [shape, setShape] = useState("wide");
  const onLoad = (e) => {
    const ratio = e.currentTarget.naturalHeight / e.currentTarget.naturalWidth;
    setShape(ratio > 1.15 ? "tall" : ratio > 0.8 ? "square" : "wide");
  };
  return [shape, onLoad];
}

// Big "featured" cards: tall and square photos sit beside the details on larger screens,
// wide photos sit above them. This way a photo is never cropped or padded.
export const FEATURED = {
  tall: { card: "md:flex", pic: "md:w-[340px] md:shrink-0", body: "md:flex-1 md:justify-center md:p-10", side: "md:border-t-0 md:border-l-4" },
  square: { card: "lg:flex", pic: "lg:w-[480px] lg:shrink-0", body: "lg:flex-1 lg:justify-center lg:p-10", side: "lg:border-t-0 lg:border-l-4" },
  wide: { card: "", pic: "", body: "md:px-10", side: "" },
};
