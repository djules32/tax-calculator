"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingDown, Wallet, Receipt, GraduationCap, Scale, Info, AlertTriangle } from "lucide-react";
import type { TaxResult } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/tax-calculator";
import { ACTIVITY_LABELS } from "@/lib/constants";

interface TaxSummaryProps {
  result: TaxResult;
  hasACRE: boolean;
}

function LineItem({
  label,
  rate,
  amount,
  tooltip,
  isDeduction = false,
  isBold = false,
}: {
  label: string;
  rate?: string;
  amount: number;
  tooltip?: string;
  isDeduction?: boolean;
  isBold?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between py-2 ${isBold ? "font-semibold" : ""}`}>
      <div className="flex items-center gap-2">
        <span className={`text-sm ${isDeduction ? "text-destructive" : ""}`}>{label}</span>
        {rate && (
          <Badge variant="outline" className="text-xs font-normal">
            {rate}
          </Badge>
        )}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <span className={`text-sm ${isDeduction ? "text-destructive" : ""} ${isBold ? "text-base" : ""}`}>
        {isDeduction ? "−" : ""}{formatCurrency(amount)}
      </span>
    </div>
  );
}

export function TaxSummary({ result, hasACRE }: TaxSummaryProps) {
  const {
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
  } = result;

  const irAmount = versementLiberatoire
    ? versementLiberatoire.amount
    : (irBareme?.estimatedTax ?? 0);

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Wallet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Chiffre d&apos;affaires</p>
                <p className="text-lg font-bold">{formatCurrency(revenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total charges</p>
                <p className="text-lg font-bold text-red-600 dark:text-red-400">{formatCurrency(totalCharges)}</p>
                <p className="text-xs text-muted-foreground">{formatPercent(effectiveRate)} du CA</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Receipt className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Revenu net estimé</p>
                <p className="text-lg font-bold text-green-600 dark:text-green-400">{formatCurrency(netIncome)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre de répartition */}
      <Card>
        <CardContent className="pt-4 pb-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Répartition du CA</span>
            <span className="font-medium">{formatPercent(effectiveRate)} de charges</span>
          </div>
          <div className="h-4 rounded-full overflow-hidden bg-muted flex">
            <div
              className="bg-red-400 dark:bg-red-600"
              style={{ width: `${(socialContributions.finalAmount / revenue) * 100}%` }}
            />
            <div
              className="bg-orange-400 dark:bg-orange-600"
              style={{ width: `${(cfp.amount / revenue) * 100}%` }}
            />
            <div
              className="bg-yellow-400 dark:bg-yellow-600"
              style={{ width: `${(irAmount / revenue) * 100}%` }}
            />
            <div className="bg-green-400 dark:bg-green-600 flex-1" />
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-400 dark:bg-red-600 inline-block" /> Cotisations sociales</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-orange-400 dark:bg-orange-600 inline-block" /> CFP</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-yellow-400 dark:bg-yellow-600 inline-block" /> Impôt sur le revenu</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-600 inline-block" /> Revenu net</span>
          </div>
        </CardContent>
      </Card>

      {/* Détail des charges */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Scale className="h-4 w-4" />
            Détail des charges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 pb-3 border-b">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>Activité :</span>
              <span className="font-medium text-foreground">{ACTIVITY_LABELS[activityType]}</span>
            </div>
          </div>

          {/* Cotisations sociales */}
          <div className="space-y-0">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Cotisations sociales (URSSAF)</p>
            <LineItem
              label="Taux de base"
              rate={formatPercent(socialContributions.rate)}
              amount={socialContributions.amount}
            />
            {hasACRE && (
              <LineItem
                label="Réduction ACRE"
                amount={socialContributions.acreReduction}
                isDeduction
                tooltip="Aide aux Créateurs et Repreneurs d'Entreprise — réduction temporaire sur 12 mois"
              />
            )}
            <LineItem
              label="Cotisations nettes"
              amount={socialContributions.finalAmount}
              isBold
            />
          </div>

          <Separator className="my-3" />

          {/* CFP */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Formation professionnelle</p>
            <LineItem
              label="Contribution CFP"
              rate={formatPercent(cfp.rate)}
              amount={cfp.amount}
              tooltip="Contribution à la Formation Professionnelle — finance l'accès au CPF"
            />
          </div>

          <Separator className="my-3" />

          {/* IR */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Impôt sur le revenu
              {versementLiberatoire && (
                <Badge variant="secondary" className="ml-2 text-xs font-normal">Versement libératoire</Badge>
              )}
              {irBareme && !versementLiberatoire && (
                <Badge variant="secondary" className="ml-2 text-xs font-normal">Régime normal (estimé)</Badge>
              )}
            </p>

            {versementLiberatoire && (
              <LineItem
                label="Versement libératoire"
                rate={formatPercent(versementLiberatoire.rate)}
                amount={versementLiberatoire.amount}
                tooltip="Payé mensellement/trimestriellement avec les cotisations sociales"
              />
            )}

            {irBareme && (
              <>
                <LineItem
                  label={`Abattement forfaitaire (${irBareme.abattementRate}%)`}
                  amount={result.revenue - irBareme.taxableIncome}
                  isDeduction
                  tooltip="Déduction forfaitaire représentant les frais professionnels"
                />
                <LineItem
                  label="Revenu imposable (AE)"
                  amount={irBareme.taxableIncome}
                />
                <LineItem
                  label={`IR estimé${irBareme.tmi > 0 ? ` (TMI ${irBareme.tmi}%)` : ""}`}
                  amount={irBareme.estimatedTax}
                  isBold
                  tooltip={irBareme.tmi === 0 ? "Estimé via le barème progressif en considérant uniquement les revenus AE" : `Calculé au taux marginal de ${irBareme.tmi}%`}
                />
              </>
            )}
          </div>

          <Separator className="my-3" />

          {/* Total */}
          <div className="space-y-2 pt-1">
            <div className="flex justify-between font-semibold">
              <span>Total charges</span>
              <span className="text-destructive">{formatCurrency(totalCharges)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Revenu net</span>
              <span className="text-green-600 dark:text-green-400">{formatCurrency(netIncome)}</span>
            </div>
            <Progress value={Math.min((netIncome / revenue) * 100, 100)} className="h-2" />
            <p className="text-xs text-muted-foreground text-right">
              Vous conservez {formatPercent((netIncome / revenue) * 100)} de votre CA
            </p>
          </div>
        </CardContent>
      </Card>

      {/* TVA */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Situation TVA
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Statut</span>
            {tvaStatus.isExempt ? (
              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 border-amber-300">
                Franchise en base de TVA
              </Badge>
            ) : (
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-300">
                Assujetti à la TVA
              </Badge>
            )}
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Seuil franchise</span>
            <span>{formatCurrency(tvaStatus.threshold)}</span>
          </div>

          {tvaStatus.isExempt && (
            <div className="text-sm text-muted-foreground bg-muted rounded-md p-3">
              Mention obligatoire sur factures : <strong>« TVA non applicable, art. 293B du CGI »</strong>
            </div>
          )}

          {!tvaStatus.isExempt && (
            <>
              <Separator />
              <LineItem label="TVA collectée (20% sur CA)" amount={tvaStatus.vatToCollect} />
              <LineItem label="TVA déductible (achats)" amount={tvaStatus.vatDeductible} isDeduction />
              <LineItem label="TVA nette à reverser" amount={tvaStatus.vatBalance} isBold />
            </>
          )}
        </CardContent>
      </Card>

      {/* Avertissement IR */}
      {irBareme && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <p className="font-semibold mb-1">Estimation de l&apos;impôt sur le revenu</p>
                <p>
                  Le calcul de l&apos;IR est une estimation basée {irBareme.tmi === 0 ? "sur le barème progressif appliqué uniquement aux revenus AE" : `sur votre TMI de ${irBareme.tmi}%`}.
                  Pour un calcul précis tenant compte de l&apos;ensemble de vos revenus du foyer fiscal,
                  utilisez le simulateur officiel{" "}
                  <a
                    href="https://www.impots.gouv.fr/simulateur/calcul-impot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-amber-900"
                  >
                    impots.gouv.fr
                  </a>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
