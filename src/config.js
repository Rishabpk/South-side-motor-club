// Everything club-specific lives here, so the components stay generic.
export const API_URL = "https://script.google.com/macros/s/AKfycbyPalGSFge81Yr1lYAK_g2lT_YBF6A-tCTth8SEjOtV1WFUlFF4s_4_P66g5P_eNHMFFg/exec";
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL ?? "";

// Background video for the hero. Put the file in /public and set its name, e.g. VITE_HERO_VIDEO=hero.mp4. Set it empty to turn the video off.
export const HERO_VIDEO = import.meta.env.VITE_HERO_VIDEO ?? "hero.mp4";
// Members who forget their PIN message this number. It is public. Country code first, digits only.
export const ADMIN_WHATSAPP = "919962646586";
export const INSTAGRAM = "https://www.instagram.com/southsidemotorclub";

// Optional features.
export const FEATURES = { ticketing: false };

export const ABOUT = [
  { title: "Drives and cruises", text: "Wake up early, meet at the starting point and roll out together. Sunrise runs, long cruises and the odd surprise route." },
  { title: "Car meets and events", text: "Open meets where owners park up, talk shop and meet the rest of the city’s car crowd." },
];

// The Rules & FAQ page. Edit the wording here; add or remove lines freely.
export const RULES = [
  { title: "Drive responsibly", text: "Follow traffic laws and speed limits. No racing, stunts or burnouts on public roads." },
  { title: "Come road ready", text: "Carry your licence, registration, insurance and emission certificate, and arrive with enough fuel." },
  { title: "Stay with the convoy", text: "Be on time, follow the lead car and the planned route, and keep a safe distance." },
  { title: "No drinking and driving", text: "Anyone under the influence of alcohol or drugs does not drive." },
  { title: "Respect everyone", text: "Be courteous to members, the public and venue staff. Ask before touching or photographing someone’s car up close." },
  { title: "Leave it clean", text: "Park properly, avoid needless revving near homes and take your litter with you." },
];

export const RULES_NOTE = "Everyone is expected to follow these rules. Breaking them has consequences, depending on what was done.";

export const FAQ = [
  { q: "Who can join?", a: "Owners of luxury, sports and supercars or superbikes. Every application is reviewed by our admins." },
  { q: "How do I join?", a: "Fill in the form on the Join Us page with your details and a photo of each vehicle. Once approved, your ride appears in the garage and you’ll be added to our WhatsApp community." },
  { q: "Is there a joining fee or event fee?", a: "Please contact us on our Instagram page, @southsidemotorclub, for details on fees." },
  { q: "Can passengers come along?", a: "Yes, passengers are welcome." },
  { q: "Can guests bring their own cars?", a: "Guests who want to bring a car need to contact us first on our Instagram page, @southsidemotorclub." },
  { q: "What happens if someone breaks a rule?", a: "They face consequences based on what they did. Please make sure you follow the rules." },
  { q: "Can I add another car or bike later?", a: "Yes. On the Join Us page, choose “Edit my profile”, sign in with your WhatsApp number and PIN, and add it. Changes go to the admins for approval." },
  { q: "I forgot my PIN. What do I do?", a: "Tap “Forgot PIN?” on the Join Us page to message an admin on WhatsApp. A new PIN is sent to the number on your profile." },
  { q: "Where can I find upcoming drives and meets?", a: "They’re listed under Events on the home page, and shared on our Instagram." },
  { q: "Where can I see photos from past events?", a: "Open the Photos page for albums from our drives and meets." },
];
