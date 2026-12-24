const taka = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 })

// "22,000 BDT". Caterly shows prices in Bangladeshi taka.
export const bdt = (amount: number) => `${taka.format(amount)} BDT`
export const count = (n: number) => taka.format(n)

// Event dates are stored as calendar days at UTC midnight, so they're formatted in UTC.
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})
export const eventDay = (iso: string) => day.format(new Date(iso))

// "19:30" -> "7:30 pm"
export function clock(time: string) {
  const [h, m] = time.split(":").map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return time
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`
}
