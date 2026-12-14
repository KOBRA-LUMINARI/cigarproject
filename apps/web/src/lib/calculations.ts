export type SmokingEstimate = { cigarettesPerDay: number; yearsSmoking: number; packPrice?: number; cigarettesPerPack?: number };
export function calculatePackYears(input: SmokingEstimate): number {
  return (Math.max(0,input.cigarettesPerDay) / Math.max(1,input.cigarettesPerPack ?? 20)) * Math.max(0,input.yearsSmoking);
}
export function calculateAnnualCigarettes(cigarettesPerDay: number): number { return Math.max(0,cigarettesPerDay) * 365; }
export function calculateAnnualSpend(input: SmokingEstimate): number | null {
  if (input.packPrice === undefined || input.packPrice <= 0) return null;
  return (Math.max(0,input.cigarettesPerDay) / Math.max(1,input.cigarettesPerPack ?? 20)) * input.packPrice * 365;
}
export function formatNumber(value:number,maximumFractionDigits=0):string { return new Intl.NumberFormat("pt-BR",{maximumFractionDigits}).format(value); }
export function formatCurrency(value:number):string { return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(value); }
export function elapsedLabel(from:Date,now=new Date()):string {
  const minutes=Math.floor(Math.max(0,now.getTime()-from.getTime())/60000), days=Math.floor(minutes/1440), hours=Math.floor((minutes%1440)/60), rest=minutes%60;
  if(days>0) return `${days} dia${days===1?"":"s"} e ${hours} h`;
  if(hours>0) return `${hours} h e ${rest} min`;
  return `${rest} min`;
}
export function toLocalDateTimeInput(date=new Date()):string { const offset=date.getTimezoneOffset(); return new Date(date.getTime()-offset*60000).toISOString().slice(0,16); }
