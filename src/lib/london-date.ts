/**
 * A date as YYYY-MM-DD in a given time zone (London by default), built from its
 * parts so it is the same in every browser. (Formatting with the "en-CA" locale
 * gives YYYY-MM-DD in most browsers but DD/MM/YYYY or MM/DD/YYYY in some older
 * Safari versions, which made the countdown read "in NaN days".)
 */
export function isoDateIn(at: Date = new Date(), timeZone = "Europe/London"): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
