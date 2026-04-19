"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trash2, PlusCircle, AlertCircle } from "lucide-react";
import type { Purchase, TVARate } from "@/lib/types";
import { formatCurrency } from "@/lib/tax-calculator";
import { TVA_FRANCHISE_SEUILS } from "@/lib/constants";

const TVA_RATES: { value: TVARate; label: string }[] = [
  { value: 20, label: "20 % — Taux normal" },
  { value: 10, label: "10 % — Taux intermédiaire" },
  { value: 5.5, label: "5,5 % — Taux réduit" },
  { value: 2.1, label: "2,1 % — Taux super réduit" },
  { value: 0, label: "0 % — Exonéré" },
];

interface PurchasesFormProps {
  purchases: Purchase[];
  revenue: number;
  activityType: string;
  onAdd: (description: string, amountHT: number, tvaRate: TVARate) => void;
  onRemove: (id: string) => void;
}

export function PurchasesForm({ purchases, revenue, activityType, onAdd, onRemove }: PurchasesFormProps) {
  const [description, setDescription] = useState("");
  const [amountHT, setAmountHT] = useState("");
  const [tvaRate, setTvaRate] = useState<TVARate>(20);

  const threshold = activityType === "VENTE" ? TVA_FRANCHISE_SEUILS.vente : TVA_FRANCHISE_SEUILS.services;
  const isExempt = revenue <= threshold;

  const totalHT = purchases.reduce((sum, p) => sum + p.amountHT, 0);
  const totalTVA = purchases.reduce((sum, p) => sum + p.amountHT * (p.tvaRate / 100), 0);
  const totalTTC = totalHT + totalTVA;

  function handleAdd() {
    const amount = parseFloat(amountHT);
    if (!description.trim() || isNaN(amount) || amount <= 0) return;
    onAdd(description.trim(), amount, tvaRate);
    setDescription("");
    setAmountHT("");
  }

  return (
    <div className="space-y-6">
      {isExempt && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <p className="font-semibold mb-1">Franchise en base de TVA</p>
                <p>
                  Votre CA ({formatCurrency(revenue)}) est inférieur au seuil de franchise TVA ({formatCurrency(threshold)}).
                  Vous n&apos;êtes pas assujetti à la TVA : vous ne la collectez pas et <strong>ne pouvez pas la déduire</strong> sur vos achats.
                  La TVA payée sur vos achats est une charge définitive.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!isExempt && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex gap-3">
              <div className="text-sm text-green-800 dark:text-green-200">
                <p className="font-semibold mb-1">Assujetti à la TVA</p>
                <p>
                  Votre CA dépasse le seuil de franchise ({formatCurrency(threshold)}).
                  Vous collectez la TVA sur vos ventes et pouvez déduire la TVA sur vos achats professionnels.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulaire ajout */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ajouter un achat professionnel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="purchaseDesc">Description</Label>
            <Input
              id="purchaseDesc"
              placeholder="Ex: Ordinateur portable, logiciel, matériel..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchaseAmount">Montant HT (€)</Label>
              <Input
                id="purchaseAmount"
                type="number"
                min={0}
                step={0.01}
                placeholder="0.00"
                value={amountHT}
                onChange={(e) => setAmountHT(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchaseTVA">Taux de TVA</Label>
              <Select
                value={String(tvaRate)}
                onValueChange={(v) => setTvaRate(parseFloat(v ?? "20") as TVARate)}
              >
                <SelectTrigger id="purchaseTVA">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TVA_RATES.map((r) => (
                    <SelectItem key={r.value} value={String(r.value)}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {amountHT && parseFloat(amountHT) > 0 && (
            <div className="text-sm text-muted-foreground bg-muted rounded-md p-3 flex justify-between">
              <span>Montant TTC :</span>
              <span className="font-medium">
                {formatCurrency(parseFloat(amountHT) * (1 + tvaRate / 100))}
              </span>
            </div>
          )}

          <Button onClick={handleAdd} className="w-full" disabled={!description.trim() || !amountHT}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Ajouter cet achat
          </Button>
        </CardContent>
      </Card>

      {/* Liste des achats */}
      {purchases.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Achats enregistrés
              <Badge variant="secondary" className="ml-2">{purchases.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {purchases.map((purchase) => (
              <div key={purchase.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-card">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{purchase.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatCurrency(purchase.amountHT)} HT + {purchase.tvaRate}% TVA = {formatCurrency(purchase.amountHT * (1 + purchase.tvaRate / 100))} TTC
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="outline" className="text-xs">
                    TVA : {formatCurrency(purchase.amountHT * (purchase.tvaRate / 100))}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => onRemove(purchase.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            <Separator />

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Total HT :</span>
                <span>{formatCurrency(totalHT)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Total TVA :</span>
                <span>{formatCurrency(totalTVA)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total TTC :</span>
                <span>{formatCurrency(totalTTC)}</span>
              </div>
              {!isExempt && (
                <div className="flex justify-between text-green-600 dark:text-green-400 font-semibold">
                  <span>TVA déductible :</span>
                  <span>−{formatCurrency(totalTVA)}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
