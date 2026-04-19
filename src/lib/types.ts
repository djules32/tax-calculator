export type ActivityType = "VENTE" | "SERVICES_BIC" | "LIBERAL_BNC" | "CIPAV";

export type CFPSector = "COMMERCE" | "ARTISANAT" | "LIBERAL";

export type TVARate = 20 | 10 | 5.5 | 2.1 | 0;

export interface Purchase {
  id: string;
  description: string;
  amountHT: number;
  tvaRate: TVARate;
}

export interface TaxInputs {
  activityType: ActivityType;
  cfpSector: CFPSector;
  revenue: number;
  hasACRE: boolean;
  acreBeforeJuly2026: boolean;
  hasVersementLiberatoire: boolean;
  // For IR barème: estimated marginal tax rate (TMI)
  estimatedTMI: number;
  purchases: Purchase[];
}

export interface SocialContributions {
  rate: number;
  amount: number;
  acreReduction: number;
  finalAmount: number;
}

export interface CFPContribution {
  rate: number;
  amount: number;
}

export interface VersementLiberatoire {
  rate: number;
  amount: number;
}

export interface IRBareme {
  abattementRate: number;
  taxableIncome: number;
  estimatedTax: number;
  tmi: number;
}

export interface TVAStatus {
  isExempt: boolean;
  threshold: number;
  vatToCollect: number;
  vatDeductible: number;
  vatBalance: number;
}

export interface TaxResult {
  revenue: number;
  activityType: ActivityType;
  socialContributions: SocialContributions;
  cfp: CFPContribution;
  versementLiberatoire: VersementLiberatoire | null;
  irBareme: IRBareme | null;
  tvaStatus: TVAStatus;
  totalCharges: number;
  netIncome: number;
  effectiveRate: number;
}
