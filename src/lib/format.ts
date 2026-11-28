const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatINR(amount: number) { return inr.format(amount); }

export function bedroomLabel(min: number | null, max = min) {
  if (min === null || max === null) return "Bedrooms not listed";
  if (max === 0) return "Studio";
  if (min === 0) return `Studio–${max} beds`;
  return min === max ? `${min} ${min === 1 ? "bed" : "beds"}` : `${min}–${max} beds`;
}
