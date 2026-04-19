"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, ShoppingCart, BarChart3, ExternalLink } from "lucide-react";
import { ActivityForm } from "@/components/calculator/ActivityForm";
import { PurchasesForm } from "@/components/calculator/PurchasesForm";
import { TaxSummary } from "@/components/calculator/TaxSummary";
import { useTaxCalculator } from "@/hooks/useTaxCalculator";
import type { TVARate } from "@/lib/types";

export default function Home() {
  const {
    inputs,
    result,
    setActivityType,
    setCFPSector,
    setRevenue,
    updateField,
    addPurchase,
    removePurchase,
  } = useTaxCalculator();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900">
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Calculator className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">Simulateur Auto-Entrepreneur</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Taxes &amp; Cotisations France</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-normal hidden sm:inline-flex">
              Taux 2026
            </Badge>
            <a
              href="https://www.autoentrepreneur.urssaf.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 hidden sm:flex"
            >
              URSSAF officiel <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Calculateur de taxes</h2>
          <p className="text-muted-foreground mt-1">
            Cotisations sociales URSSAF, CFP, impôt sur le revenu et TVA — taux officiels 2026
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8">
          {/* Colonne gauche : formulaires */}
          <div>
            <Tabs defaultValue="activite">
              <TabsList className="w-full mb-6">
                <TabsTrigger value="activite" className="flex-1 gap-2">
                  <Calculator className="h-4 w-4" />
                  <span className="hidden sm:inline">Mon activité</span>
                  <span className="sm:hidden">Activité</span>
                </TabsTrigger>
                <TabsTrigger value="achats" className="flex-1 gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span className="hidden sm:inline">Mes achats</span>
                  <span className="sm:hidden">Achats</span>
                  {inputs.purchases.length > 0 && (
                    <Badge variant="secondary" className="text-xs ml-1">{inputs.purchases.length}</Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="activite">
                <ActivityForm
                  inputs={inputs}
                  onActivityTypeChange={setActivityType}
                  onCFPSectorChange={setCFPSector}
                  onRevenueChange={setRevenue}
                  onFieldChange={updateField}
                />
              </TabsContent>

              <TabsContent value="achats">
                <PurchasesForm
                  purchases={inputs.purchases}
                  revenue={inputs.revenue}
                  activityType={inputs.activityType}
                  onAdd={(desc, amt, tva) => addPurchase(desc, amt, tva as TVARate)}
                  onRemove={removePurchase}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Colonne droite : résultats */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Résumé fiscal</h3>
            </div>

            {!result ? (
              <div className="flex flex-col items-center justify-center h-64 rounded-xl border-2 border-dashed border-muted-foreground/25 text-center p-8">
                <Calculator className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground font-medium">Entrez votre chiffre d&apos;affaires</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Les calculs apparaîtront ici en temps réel
                </p>
              </div>
            ) : (
              <TaxSummary result={result} hasACRE={inputs.hasACRE} />
            )}
          </div>
        </div>

        <Separator className="my-8" />

        {/* Référence taux */}
        <div className="rounded-xl border bg-white/60 dark:bg-slate-900/60 p-6">
          <h3 className="font-semibold mb-4">Référence des taux 2026</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="font-medium text-muted-foreground mb-2 uppercase text-xs tracking-wide">Cotisations sociales</p>
              <ul className="space-y-1">
                <li className="flex justify-between"><span>Vente (BIC)</span><span className="font-mono font-medium">12,3%</span></li>
                <li className="flex justify-between"><span>Services (BIC)</span><span className="font-mono font-medium">21,2%</span></li>
                <li className="flex justify-between"><span>Libéral (BNC)</span><span className="font-mono font-medium">25,6%</span></li>
                <li className="flex justify-between"><span>CIPAV</span><span className="font-mono font-medium">23,2%</span></li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-muted-foreground mb-2 uppercase text-xs tracking-wide">CFP</p>
              <ul className="space-y-1">
                <li className="flex justify-between"><span>Commerce</span><span className="font-mono font-medium">0,10%</span></li>
                <li className="flex justify-between"><span>Artisanat</span><span className="font-mono font-medium">0,30%</span></li>
                <li className="flex justify-between"><span>Libéral</span><span className="font-mono font-medium">0,20%</span></li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-muted-foreground mb-2 uppercase text-xs tracking-wide">Versement libératoire</p>
              <ul className="space-y-1">
                <li className="flex justify-between"><span>Vente</span><span className="font-mono font-medium">1,0%</span></li>
                <li className="flex justify-between"><span>Services</span><span className="font-mono font-medium">1,7%</span></li>
                <li className="flex justify-between"><span>Libéral</span><span className="font-mono font-medium">2,2%</span></li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-muted-foreground mb-2 uppercase text-xs tracking-wide">Plafonds CA 2026</p>
              <ul className="space-y-1">
                <li className="flex justify-between"><span>Vente</span><span className="font-mono font-medium">188 700 €</span></li>
                <li className="flex justify-between"><span>Services</span><span className="font-mono font-medium">77 700 €</span></li>
                <li className="flex justify-between"><span>TVA vente</span><span className="font-mono font-medium">85 000 €</span></li>
                <li className="flex justify-between"><span>TVA services</span><span className="font-mono font-medium">37 500 €</span></li>
              </ul>
            </div>
          </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground mt-8 pb-8">
          <p>
            Simulateur à titre informatif — Pour une situation personnalisée, consultez un expert-comptable ou l&apos;{" "}
            <a href="https://www.autoentrepreneur.urssaf.fr" target="_blank" rel="noopener noreferrer" className="underline">
              URSSAF
            </a>.
          </p>
          <p className="mt-1">Taux applicables au 1er janvier 2026 — Source : URSSAF, service-public.fr</p>
        </footer>
      </main>
    </div>
  );
}
