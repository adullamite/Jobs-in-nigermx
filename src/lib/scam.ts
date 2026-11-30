// Words that often appear in advance-fee job scams. A match holds the job for review.
const PATTERNS = [
  /registration fee/i,
  /application fee/i,
  /processing fee/i,
  /form fee/i,
  /training fee/i,
  /pay\s+(?:a\s+)?(?:fee|token|sum|money)/i,
  /pay to (?:apply|register|get)/i,
  /\bpay\s*₦/i,
  /send\s+(?:money|₦)/i,
  /bank transfer/i,
  /account (?:number|no\.?)\s*[:\-]?\s*\d{10}/i,
  /\bmmm\b|ponzi|investment opportunity/i,
];

export function scamFlags(...texts: (string | null | undefined)[]): string[] {
  const text = texts.filter(Boolean).join("\n");
  return PATTERNS.flatMap((p) => {
    const m = text.match(p);
    return m ? [m[0]] : [];
  });
}
