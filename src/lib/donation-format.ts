/**
 * Fills a donate-button template such as "￥{amount}. 寄付する" with a yen
 * amount grouped by thousands ("￥5,000. 寄付する"). Display only: the
 * integer passed to Stripe is never formatted.
 */
export function formatDonateButton(template: string, amount: number): string {
  return template.replace("{amount}", formatYenDigits(amount));
}

/** Thousands-grouped digits without a currency sign: 30000 → "30,000". */
export function formatYenDigits(amount: number): string {
  return Math.trunc(amount).toLocaleString("en-US");
}
