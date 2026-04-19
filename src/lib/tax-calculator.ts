import type { ActivityType, TaxInputs, TaxResult, TVAStatus } from "./types";
import {
  SOCIAL_CONTRIBUTION_RATES,
  CFP_RATES,
  VERSEMENT_LIBERATOIRE_RATES,
  ABATTEMENT_RATES,
  TVA_FRANCHISE_SEUILS,
  ACRE_REDUCTION_RATE_BEFORE_JULY_2026,
  ACRE_REDUCTION_RATE_FROM_JULY_2026,
  IR_TRANCHES,
} from "./constants";

function getACREReductionRate(beforeJuly2026: boolean): number {
  return beforeJuly2026
    ? ACRE_REDUCTION_RATE_BEFORE_JULY_2026
    : ACRE_REDUCTION_RATE_FROM_JULY_2026;
}

function getTVAThreshold(activityType: ActivityType): number {
  return activityType === "VENTE"
    ? TVA_FRANCHISE_SEUILS.vente
    : TVA_FRANCHISE_SEUILS.services;
}

function estimateIRFromTranches(taxableIncome: number): { tax: number; tmi: number } {
  let tax = 0;
  let tmi = 0;
  for (const tranche of IR_TRANCHES) {
    if (taxableIncome <= tranche.min) break;
    const upper = Math.min(taxableIncome, tranche.max);
    tax += (upper - tranche.min) * (tranche.rate / 100);
    tmi = tranche.rate;
  }
  return { tax, tmi };
}

export function calculateTaxes(inputs: TaxInputs): TaxResult {
  const { activityType, cfpSector, revenue, hasACRE, acreBeforeJuly2026, hasVersementLiberatoire, estimatedTMI, purchases } = inputs;

  // --- Cotisations sociales ---
  const baseRate = SOCIAL_CONTRIBUTION_RATES[activityType];
  const acreReduction = hasACRE ? getACREReductionRate(acreBeforeJuly2026) : 0;
  const effectiveSocialRate = baseRate * (1 - acreReduction / 100);
  const socialAmount = revenue * (effectiveSocialRate / 100);
  const socialRaw = revenue * (baseRate / 100);

  const socialContributions = {
    rate: baseRate,
    amount: socialRaw,
    acreReduction: socialRaw - socialAmount,
    finalAmount: socialAmount,
  };

  // --- CFP ---
  const cfpRate = CFP_RATES[cfpSector];
  const cfpAmount = revenue * (cfpRate / 100);
  const cfp = { rate: cfpRate, amount: cfpAmount };

  // --- Impôt sur le revenu ---
  let versementLiberatoire = null;
  let irBareme = null;

  if (hasVersementLiberatoire) {
    const vlRate = VERSEMENT_LIBERATOIRE_RATES[activityType];
    versementLiberatoire = {
      rate: vlRate,
      amount: revenue * (vlRate / 100),
    };
  } else {
    const abattementRate = ABATTEMENT_RATES[activityType];
    const minAbattement = 305;
    const abattement = Math.max(revenue * (abattementRate / 100), minAbattement);
    const taxableIncome = Math.max(revenue - abattement, 0);
    let estimatedTax: number;
    let tmi: number;

    if (estimatedTMI > 0) {
      // User provided TMI directly
      estimatedTax = taxableIncome * (estimatedTMI / 100);
      tmi = estimatedTMI;
    } else {
      // Estimate from barème (only on AE income, no other income)
      const result = estimateIRFromTranches(taxableIncome);
      estimatedTax = result.tax;
      tmi = result.tmi;
    }

    irBareme = {
      abattementRate,
      taxableIncome,
      estimatedTax,
      tmi,
    };
  }

  // --- TVA ---
  const tvaThreshold = getTVAThreshold(activityType);
  const isExempt = revenue <= tvaThreshold;

  let vatToCollect = 0;
  let vatDeductible = 0;

  if (!isExempt) {
    // Assujetti à la TVA: collecter 20% sur CA HT
    vatToCollect = revenue * 0.2;
    // TVA déductible sur achats
    for (const purchase of purchases) {
      vatDeductible += purchase.amountHT * (purchase.tvaRate / 100);
    }
  }

  const tvaStatus: TVAStatus = {
    isExempt,
    threshold: tvaThreshold,
    vatToCollect,
    vatDeductible,
    vatBalance: vatToCollect - vatDeductible,
  };

  // --- Total charges ---
  const irAmount = hasVersementLiberatoire
    ? (versementLiberatoire?.amount ?? 0)
    : (irBareme?.estimatedTax ?? 0);

  const totalCharges = socialAmount + cfpAmount + irAmount;
  const netIncome = revenue - totalCharges;
  const effectiveRate = revenue > 0 ? (totalCharges / revenue) * 100 : 0;

  return {
    revenue,
    activityType,
    socialContributions,
    cfp,
    versementLiberatoire,
    irBareme,
    tvaStatus,
    totalCharges,
    netIncome,
    effectiveRate,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(rate: number): string {
  return `${rate.toFixed(2).replace(/\.00$/, "")} %`;
}
