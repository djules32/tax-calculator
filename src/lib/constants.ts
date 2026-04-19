import type { ActivityType, CFPSector } from "./types";

// Cotisations sociales 2026 (taux en %)
export const SOCIAL_CONTRIBUTION_RATES: Record<ActivityType, number> = {
  VENTE: 12.3,
  SERVICES_BIC: 21.2,
  LIBERAL_BNC: 25.6,
  CIPAV: 23.2,
};

// Contribution à la Formation Professionnelle 2026 (taux en %)
export const CFP_RATES: Record<CFPSector, number> = {
  COMMERCE: 0.1,
  ARTISANAT: 0.3,
  LIBERAL: 0.2,
};

// Versement libératoire de l'IR (taux en %)
export const VERSEMENT_LIBERATOIRE_RATES: Record<ActivityType, number> = {
  VENTE: 1.0,
  SERVICES_BIC: 1.7,
  LIBERAL_BNC: 2.2,
  CIPAV: 2.2,
};

// Abattements forfaitaires pour IR barème (%)
export const ABATTEMENT_RATES: Record<ActivityType, number> = {
  VENTE: 71,
  SERVICES_BIC: 50,
  LIBERAL_BNC: 34,
  CIPAV: 34,
};

// Plafonds chiffre d'affaires micro-régime 2026
export const CA_PLAFONDS: Record<"vente" | "services", number> = {
  vente: 188700,
  services: 77700,
};

// Seuils franchise en base de TVA 2026
export const TVA_FRANCHISE_SEUILS: Record<"vente" | "services", number> = {
  vente: 85000,
  services: 37500,
};

// Réduction ACRE sur cotisations sociales (%)
export const ACRE_REDUCTION_RATE_BEFORE_JULY_2026 = 50; // 50% jusqu'au 1er juillet 2026
export const ACRE_REDUCTION_RATE_FROM_JULY_2026 = 40;   // 40% à partir du 1er juillet 2026

// Barème IR 2025 (revenus 2025, déclarés en 2026)
export const IR_TRANCHES = [
  { min: 0, max: 11294, rate: 0 },
  { min: 11294, max: 28797, rate: 11 },
  { min: 28797, max: 82342, rate: 30 },
  { min: 82342, max: 177106, rate: 41 },
  { min: 177106, max: Infinity, rate: 45 },
];

// Libellés d'affichage
export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  VENTE: "Vente de marchandises (BIC)",
  SERVICES_BIC: "Prestations de services (BIC)",
  LIBERAL_BNC: "Professions libérales (BNC hors CIPAV)",
  CIPAV: "Professions libérales réglementées (CIPAV)",
};

export const CFP_SECTOR_LABELS: Record<CFPSector, string> = {
  COMMERCE: "Commerce",
  ARTISANAT: "Artisanat",
  LIBERAL: "Professions libérales",
};

export const DEFAULT_CFP_SECTOR_FOR_ACTIVITY: Record<ActivityType, CFPSector> = {
  VENTE: "COMMERCE",
  SERVICES_BIC: "ARTISANAT",
  LIBERAL_BNC: "LIBERAL",
  CIPAV: "LIBERAL",
};
