export const FIRST_TIME_DISCOUNT_PERCENT = 10;
export const STUDENT_DISCOUNT_PERCENT = 15;

export function computeDiscountAmount(
  type: "PERCENTAGE" | "FIXED",
  value: number,
  subtotal: number
): number {
  if (type === "PERCENTAGE") return Math.min((value / 100) * subtotal, subtotal);
  return Math.min(value, subtotal);
}
