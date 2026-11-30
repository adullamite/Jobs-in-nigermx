// Mirrors supabase/seed.sql. Used for static pages (one per LGA and sector)
// so they can be built without a database call.

export const LGAS = [
  ["Agaie", "agaie"], ["Agwara", "agwara"], ["Bida", "bida"], ["Borgu", "borgu"], ["Bosso", "bosso"],
  ["Chanchaga", "chanchaga"], ["Edati", "edati"], ["Gbako", "gbako"], ["Gurara", "gurara"], ["Katcha", "katcha"],
  ["Kontagora", "kontagora"], ["Lapai", "lapai"], ["Lavun", "lavun"], ["Magama", "magama"], ["Mariga", "mariga"],
  ["Mashegu", "mashegu"], ["Mokwa", "mokwa"], ["Munya", "munya"], ["Paikoro", "paikoro"], ["Rafi", "rafi"],
  ["Rijau", "rijau"], ["Shiroro", "shiroro"], ["Suleja", "suleja"], ["Tafa", "tafa"], ["Wushishi", "wushishi"],
].map(([name, slug]) => ({ name, slug }));

export const CATEGORIES = [
  ["Agriculture & Agro-processing", "agriculture"], ["Education & Teaching", "education"],
  ["Health & Medical", "health"], ["Admin & Office", "admin"], ["Sales & Customer Service", "sales"],
  ["Construction & Engineering", "engineering"], ["ICT & Tech", "tech"], ["Banking & Finance", "finance"],
  ["Hospitality & Retail", "hospitality"], ["Driving & Logistics", "logistics"],
  ["Mining & Energy", "mining-energy"], ["NGO & Development", "ngo"], ["Artisans & Skilled Trades", "trades"],
].map(([name, slug]) => ({ name, slug }));

/** Main towns, for page copy ("Minna is in Chanchaga and Bosso"). */
export const LGA_TOWNS: Record<string, string> = {
  chanchaga: "Minna", bosso: "Minna and Maikunkele", bida: "Bida", suleja: "Suleja", kontagora: "Kontagora",
  borgu: "New Bussa", lapai: "Lapai", mokwa: "Mokwa", tafa: "Sabon Wuse", paikoro: "Paiko", shiroro: "Kuta",
  rafi: "Kagara", agaie: "Agaie", katcha: "Katcha", lavun: "Kutigi", magama: "Nasko", mariga: "Bangi",
  mashegu: "Mashegu", munya: "Sarkin Pawa", rijau: "Rijau", wushishi: "Wushishi", gurara: "Gawu Babangida",
  edati: "Enagi", gbako: "Lemu", agwara: "Agwara",
};
