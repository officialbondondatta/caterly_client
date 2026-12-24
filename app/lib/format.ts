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

const month = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})
// "June 2026"
export const monthYear = (date: Date | string) => month.format(new Date(date))

// "19:30" -> "7:30 pm"
export function clock(time: string) {
  const [h, m] = time.split(":").map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return time
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`
}

const stamp = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
})
// A moment in Dhaka time: "18 Dec 2026, 11:00 pm"
export const when = (iso: string) =>
  stamp
    .format(new Date(iso))
    .replace(/\bAM\b/, "am")
    .replace(/\bPM\b/, "pm")

// Short reference shown to people, from the end of the id: "#AE23A9"
export const bookingRef = (id: string) => `#${id.slice(-6).toUpperCase()}`
