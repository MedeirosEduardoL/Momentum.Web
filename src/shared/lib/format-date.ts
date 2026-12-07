const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });
const dayFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function formatDate(isoDate: string) {
  return dateFormat.format(new Date(isoDate));
}

export function formatDateTime(isoDate: string) {
  return dateTimeFormat.format(new Date(isoDate));
}

export function formatDay(isoDay: string) {
  return dayFormat.format(new Date(isoDay));
}
