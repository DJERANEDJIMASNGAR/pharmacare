import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useGetMedicament, useUpdateMedicament, getGetMedicamentQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const medicamentSchema = z.object({
  nom: z.string().min(1, "Nom requis"),
  categorie: z.string().min(1, "Catégorie requise"),
  description: z.string().optional(),
  prixAchat: z.coerce.number().min(0),
  prixVente: z.coerce.number().min(0),
  quantite: z.coerce.number().min(0),
  seuilAlerte: z.coerce.number().optional(),
  dateExpiration: z.string().min(1, "Date requise"),
  codeBarres: z.string().optional(),
  fabricant: z.string().optional(),
});

export default function MedicamentDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: medicament, isLoading } = useGetMedicament(id, { query: { enabled: !!id } });
  const updateMutation = useUpdateMedicament();

  const form = useForm<z.infer<typeof medicamentSchema>>({
    resolver: zodResolver(medicamentSchema),
    values: medicament ? {
      nom: medicament.nom,
      categorie: medicament.categorie,
      description: medicament.description || "",
      prixAchat: medicament.prixAchat,
      prixVente: medicament.prixVente,
      quantite: medicament.quantite,
      seuilAlerte: medicament.seuilAlerte || 0,
      dateExpiration: medicament.dateExpiration.split('T')[0],
      codeBarres: medicament.codeBarres || "",
      fabricant: medicament.fabricant || "",
    } : undefined,
  });

  const onSubmit = (values: z.infer<typeof medicamentSchema>) => {
    updateMutation.mutate(
      { id, data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMedicamentQueryKey(id) });
          toast({ title: "Médicament mis à jour" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Erreur lors de la mise à jour" });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!medicament) {
    return (
      <Layout>
        <div className="text-center py-10">Médicament non trouvé</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/medicaments")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{medicament.nom}</h1>
            <p className="text-muted-foreground">Modifier les informations du médicament</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Détails</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="categorie"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Catégorie</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="prixAchat"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prix d'achat (FCFA)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="prixVente"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prix de vente (FCFA)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="quantite"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantité en stock</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="seuilAlerte"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seuil Alerte</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dateExpiration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date d'expiration</FormLabel>
                        <FormControl><Input type="date" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fabricant"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fabricant</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="codeBarres"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code Barres</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Enregistrer les modifications
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
