// Small, pure formatting helpers shared by the deal pages. No DOM, no imports.

// Integer cents to a US dollar string: 14999 -> "$149.99".
export function formatPrice(cents) {
  const n = Number(cents);
  if (!Number.isFinite(n)) return '';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n / 100);
}

// Rounded percent saved going from usual price to sale price, in cents.
export function discountPercent(saleCents, usualCents) {
  const sale = Number(saleCents);
  const usual = Number(usualCents);
  if (!Number.isFinite(sale) || !Number.isFinite(usual) || usual <= 0) return 0;
  return Math.round((1 - sale / usual) * 100);
}

// ISO timestamp to a short UTC label: "Checked Nov 28, 14:32 UTC".
export function formatChecked(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const stamp = date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  });
  return `Checked ${stamp} UTC`;
}
