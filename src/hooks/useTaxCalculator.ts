"use client";

import { useState, useMemo } from "react";
import { v4 as uuid } from "uuid";
import type { TaxInputs, Purchase, TVARate, ActivityType, CFPSector } from "@/lib/types";
import { calculateTaxes } from "@/lib/tax-calculator";
import { DEFAULT_CFP_SECTOR_FOR_ACTIVITY } from "@/lib/constants";

const DEFAULT_INPUTS: TaxInputs = {
  activityType: "SERVICES_BIC",
  cfpSector: "ARTISANAT",
  revenue: 0,
  hasACRE: false,
  acreBeforeJuly2026: false,
  hasVersementLiberatoire: false,
  estimatedTMI: 0,
  purchases: [],
};

export function useTaxCalculator() {
  const [inputs, setInputs] = useState<TaxInputs>(DEFAULT_INPUTS);

  const result = useMemo(() => {
    if (inputs.revenue <= 0) return null;
    return calculateTaxes(inputs);
  }, [inputs]);

  function updateField<K extends keyof TaxInputs>(key: K, value: TaxInputs[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function setActivityType(activityType: ActivityType) {
    setInputs((prev) => ({
      ...prev,
      activityType,
      cfpSector: DEFAULT_CFP_SECTOR_FOR_ACTIVITY[activityType],
    }));
  }

  function setCFPSector(cfpSector: CFPSector) {
    updateField("cfpSector", cfpSector);
  }

  function setRevenue(revenue: number) {
    updateField("revenue", revenue);
  }

  function addPurchase(description: string, amountHT: number, tvaRate: TVARate) {
    const purchase: Purchase = { id: uuid(), description, amountHT, tvaRate };
    setInputs((prev) => ({
      ...prev,
      purchases: [...prev.purchases, purchase],
    }));
  }

  function removePurchase(id: string) {
    setInputs((prev) => ({
      ...prev,
      purchases: prev.purchases.filter((p) => p.id !== id),
    }));
  }

  return {
    inputs,
    result,
    setActivityType,
    setCFPSector,
    setRevenue,
    updateField,
    addPurchase,
    removePurchase,
  };
}
