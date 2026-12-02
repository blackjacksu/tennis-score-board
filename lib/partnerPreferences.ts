export type PartnerPreferences = {
  zip?: string | null;
  radius_miles?: number | null;
  partner_min?: number | null;
  partner_max?: number | null;
  center?: [number, number] | null;
};

// Also recovers explicit preferences from older posts and offline demo input.
export function writtenPreferences(text: string, own: number | null): PartnerPreferences {
  const zip = text.match(/(?<!\d)(\d{5})(?:-\d{4})?(?!\d)/)?.[1];
  const digits = text.match(/(?:within|up to|radius of|最多|方圓)\s*(\d+(?:\.\d+)?|one|two|three|four|five|ten)\s*(?:miles?|mi\b|英里)/i)?.[1]?.toLowerCase();
  const words: Record<string, number> = { one:1, two:2, three:3, four:4, five:5, ten:10 };
  const radius = digits ? words[digits] ?? Number(digits) : null;
  const target = text.match(/(?:another|seeking (?:a |an )?|looking for (?:a |an )?|只找)\s*([1-7](?:\.[05])?)(?=\s*(?:player|opponent|partner|球友|級))/i);
  const exact = target ? Number(target[1]) : /(?:only.*same (?:level|rating)|same (?:level|rating) only|只找同級)/i.test(text) ? own : null;
  return {zip: zip ?? null, radius_miles: radius, partner_min: exact, partner_max: exact};
}

export function acceptsLevel(p: PartnerPreferences, level: number | null) {
  if (p.partner_min == null && p.partner_max == null) return true;
  return level != null && (p.partner_min == null || level >= p.partner_min) && (p.partner_max == null || level <= p.partner_max);
}

// Great-circle distance between Census representative points, in statute miles.
function miles(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const h = Math.sin((b[0]-a[0])*rad/2)**2 +
    Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2;
  return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1,h)));
}

export function zipFit(a: PartnerPreferences, b: PartnerPreferences): "sameZip" | "nearbyZip" | "unknown" | "outside" {
  if ((a.radius_miles != null && !a.zip) || (b.radius_miles != null && !b.zip)) return "outside";
  if (!a.zip && !b.zip) return "unknown";
  if (!a.zip || !b.zip) return "outside";
  if (a.zip === b.zip) return "sameZip";
  const limits = [a.radius_miles,b.radius_miles].filter((n): n is number => n != null);
  if (!limits.length || !a.center || !b.center) return "outside";
  return miles(a.center,b.center) <= Math.min(...limits) ? "nearbyZip" : "outside";
}

export type PreferenceOverrides = {
  zip?: string;
  radius_miles?: number;
  partner_min?: number;
  partner_max?: number;
};

export function validOverrides(p: PreferenceOverrides) {
  const validLevel = (n?: number) => n === undefined || Number.isFinite(n) && n >= 1 && n <= 7;
  return (p.zip === undefined || typeof p.zip === "string" && /^\d{5}$/.test(p.zip)) &&
    (p.radius_miles === undefined || Number.isFinite(p.radius_miles) && p.radius_miles >= 0) &&
    validLevel(p.partner_min) && validLevel(p.partner_max) &&
    (p.partner_min === undefined || p.partner_max === undefined || p.partner_min <= p.partner_max);
}


export function consistentLimits(p: PartnerPreferences) {
  if (p.radius_miles != null && !p.zip) return false;
  return p.partner_min == null || p.partner_max == null || p.partner_min <= p.partner_max;
}
