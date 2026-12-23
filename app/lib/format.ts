const taka = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 })

// "22,000 BDT". Caterly shows prices in Bangladeshi taka.
export const bdt = (amount: number) => `${taka.format(amount)} BDT`
export const count = (n: number) => taka.format(n)
