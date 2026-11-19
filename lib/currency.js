const formatter = new Intl.NumberFormat("fr-TN", {
  maximumFractionDigits: 0,
});

export function formatCurrency(amount) {
  return `${formatter.format(amount)} TND`;
}
