export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatThb(amount: number): string {
  return `฿${amount.toLocaleString("en-US")}`;
}
