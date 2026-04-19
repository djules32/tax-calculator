"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info, Building2, Euro, Settings2 } from "lucide-react";
import type { ActivityType, CFPSector, TaxInputs } from "@/lib/types";
import { ACTIVITY_LABELS, CFP_SECTOR_LABELS, CA_PLAFONDS } from "@/lib/constants";
import { formatCurrency } from "@/lib/tax-calculator";

interface ActivityFormProps {
  inputs: TaxInputs;
  onActivityTypeChange: (v: ActivityType) => void;
  onCFPSectorChange: (v: CFPSector) => void;
  onRevenueChange: (v: number) => void;
  onFieldChange: <K extends keyof TaxInputs>(key: K, value: TaxInputs[K]) => void;
}

const IR_TMI_OPTIONS = [
  { value: 0, label: "Calculer automatiquement" },
  { value: 11, label: "11 % — Tranche 2" },
  { value: 30, label: "30 % — Tranche 3" },
  { value: 41, label: "41 % — Tranche 4" },
  { value: 45, label: "45 % — Tranche 5" },
];

function InfoTip({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger>
        <Info className="h-4 w-4 text-muted-foreground cursor-help shrink-0" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{children}</TooltipContent>
    </Tooltip>
  );
}

export function ActivityForm({
  inputs,
  onActivityTypeChange,
  onCFPSectorChange,
  onRevenueChange,
  onFieldChange,
}: ActivityFormProps) {
  const plafond = inputs.activityType === "VENTE" ? CA_PLAFONDS.vente : CA_PLAFONDS.services;
  const isOverPlafond = inputs.revenue > plafond && inputs.revenue > 0;

  return (
    <div className="space-y-5">
      {/* Type d'activité */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            Type d&apos;activité
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="activityType">Catégorie d&apos;activité</Label>
            <Select value={inputs.activityType} onValueChange={(v) => onActivityTypeChange(v as ActivityType)}>
              <SelectTrigger id="activityType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(ACTIVITY_LABELS) as ActivityType[]).map((type) => (
                  <SelectItem key={type} value={type}>
                    {ACTIVITY_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Label htmlFor="cfpSector">Secteur CFP</Label>
              <InfoTip>
                <p>Détermine le taux de la Contribution à la Formation Professionnelle (Commerce 0,10% / Artisanat 0,30% / Libéral 0,20%)</p>
              </InfoTip>
            </div>
            <Select value={inputs.cfpSector} onValueChange={(v) => onCFPSectorChange(v as CFPSector)}>
              <SelectTrigger id="cfpSector" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CFP_SECTOR_LABELS) as CFPSector[]).map((sector) => (
                  <SelectItem key={sector} value={sector}>
                    {CFP_SECTOR_LABELS[sector]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Chiffre d'affaires */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Euro className="h-4 w-4 text-primary" />
            Chiffre d&apos;affaires annuel
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="revenue">CA (€ HT)</Label>
            <div className="relative">
              <Input
                id="revenue"
                type="number"
                min={0}
                step={100}
                value={inputs.revenue || ""}
                onChange={(e) => onRevenueChange(parseFloat(e.target.value) || 0)}
                placeholder="Ex: 50 000"
                className="pr-10 text-base"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">€</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-2 text-sm">
            <span className="text-muted-foreground">Plafond micro-régime</span>
            <span className="font-semibold">{formatCurrency(plafond)}</span>
          </div>

          {isOverPlafond && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive font-medium">
              ⚠️ CA dépassant le plafond ({formatCurrency(plafond)}) — bascule en régime réel recommandée.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Options fiscales */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-primary" />
            Options fiscales
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">

          {/* ACRE */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox
                id="hasACRE"
                checked={inputs.hasACRE}
                onCheckedChange={(checked) => onFieldChange("hasACRE", !!checked)}
                className="mt-0.5"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Label htmlFor="hasACRE" className="cursor-pointer font-medium">Bénéficier de l&apos;ACRE</Label>
                  <InfoTip>
                    <p>Aide aux Créateurs et Repreneurs d&apos;Entreprise. Réduit les cotisations sociales pendant la 1ère année.</p>
                  </InfoTip>
                </div>
                <p className="text-xs text-muted-foreground">Réduction 40–50% sur les cotisations sociales (1ère année)</p>
              </div>
            </div>

            {inputs.hasACRE && (
              <div className="ml-7 rounded-lg border bg-muted/50 p-3 space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Période de création
                </Label>
                <RadioGroup
                  value={inputs.acreBeforeJuly2026 ? "before" : "after"}
                  onValueChange={(v) => onFieldChange("acreBeforeJuly2026", v === "before")}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="before" id="acreB" />
                    <Label htmlFor="acreB" className="cursor-pointer flex items-center gap-2">
                      Avant juillet 2026 <Badge variant="secondary" className="text-xs">−50%</Badge>
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="after" id="acreA" />
                    <Label htmlFor="acreA" className="cursor-pointer flex items-center gap-2">
                      À partir de juillet 2026 <Badge variant="secondary" className="text-xs">−40%</Badge>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}
          </div>

          <Separator />

          {/* Versement libératoire */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox
                id="hasVL"
                checked={inputs.hasVersementLiberatoire}
                onCheckedChange={(checked) => onFieldChange("hasVersementLiberatoire", !!checked)}
                className="mt-0.5"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Label htmlFor="hasVL" className="cursor-pointer font-medium">Versement libératoire de l&apos;IR</Label>
                  <InfoTip>
                    <p>Payer l&apos;IR en même temps que les cotisations sociales (taux fixe sur le CA). Éligible si RFR 2024 ≤ 28 797 €/part.</p>
                  </InfoTip>
                </div>
                <p className="text-xs text-muted-foreground">Taux fixe appliqué au CA (1% / 1,7% / 2,2% selon activité)</p>
              </div>
            </div>

            {!inputs.hasVersementLiberatoire && (
              <div className="ml-7 space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="tmi" className="text-sm font-medium">Tranche marginale d&apos;imposition (TMI)</Label>
                  <InfoTip>
                    <p>Laissez sur &quot;Automatique&quot; si uniquement des revenus AE. Sinon, entrez votre TMI réelle pour un calcul plus précis.</p>
                  </InfoTip>
                </div>
                <Select
                  value={String(inputs.estimatedTMI)}
                  onValueChange={(v) => onFieldChange("estimatedTMI", parseInt(v ?? "0"))}
                >
                  <SelectTrigger id="tmi" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {IR_TMI_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
