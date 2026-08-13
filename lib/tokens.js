// HH Goa 2026 — design tokens
// Palette derived from the event's own golden-hour / "2:47 PM Studio" identity.

export const COLORS = {
  ink: '#14110F',      // near-black warm charcoal — base background
  inkSoft: '#1D1914',  // panels
  sand: '#F2E8D5',     // warm cream — primary text
  sandDim: '#B8AC93',  // secondary text
  coral: '#FF6B4A',    // sunset coral — primary accent
  gold: '#FFB84D',     // golden hour — secondary accent
  dusk: '#6B4984',     // dusk purple — gradient tail
  palm: '#2E5138',     // deep palm green
  palmDark: '#16261C',
};

export const GRADIENT_SUNSET = `linear-gradient(180deg, ${COLORS.gold} 0%, ${COLORS.coral} 45%, ${COLORS.dusk} 100%)`;

export const EVENT = {
  name: 'HH GOA 2026',
  fullName: 'Hacker House Goa 2026',
  dates: '28–31 OCT 2026',
  place: 'GOA, INDIA',
  geotag: '15.4909°N 73.8278°E',
  hashtag: '#FrameInGoa',
  studio: '2:47 PM STUDIO',
};

export const BUILDER_TITLES = [
  'Terminal Whisperer', 'Midnight Shipper', 'Latency Slayer', 'Sand & Syntax',
  'Beachside Debugger', 'Prod Pusher', 'Chaos Compiler', 'Sunset Architect',
  'Tide-Pool Hacker', 'Bug Whisperer', 'Merge Conflict Survivor', 'Coconut-Fueled Coder',
  'Full-Stack Castaway', 'Async Sunbather', 'Ship-It Shaman', 'Stack Overflow Surfer',
  'Golden Hour Grinder', 'Build Day Believer', 'Genesis Day Ghost', 'Zero-to-One Wanderer',
];

export function pickBuilderTitle(seed) {
  const s = String(seed || Date.now());
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return BUILDER_TITLES[h % BUILDER_TITLES.length];
}
