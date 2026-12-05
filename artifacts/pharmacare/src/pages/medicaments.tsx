import { useState } from "react";
import { Link } from "wouter";
import { useListMedicaments, useDeleteMedicament, getListMedicamentsQueryKey, Medicament } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatFCFA } from "@/lib/utils";
import { Pill, Search, Plus, Trash2, Edit } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function Medicaments() {
  const [search, setSearch] = useState("");
  const { data: medicaments, isLoading } = useListMedicaments({ search });
  const deleteMutation = useDeleteMedicament();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce médicament ?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMedicamentsQueryKey() });
          toast({ title: "Médicament supprimé" });
        }
      });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Médicaments</h1>
            <p className="text-muted-foreground">Gérez le catalogue des médicaments</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau Médicament
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Prix Vente</TableHead>
                  <TableHead>Expiration</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">Chargement...</TableCell>
                  </TableRow>
                ) : medicaments?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">Aucun médicament trouvé</TableCell>
                  </TableRow>
                ) : (
                  medicaments?.map((med: Medicament) => (
                    <TableRow key={med.id}>
                      <TableCell className="font-medium">
                        <Link href={`/medicaments/${med.id}`} className="hover:underline text-primary">
                          {med.nom}
                        </Link>
                      </TableCell>
                      <TableCell>{med.categorie}</TableCell>
                      <TableCell>
                        <span className={med.quantite <= (med.seuilAlerte || 0) ? "text-destructive font-bold" : ""}>
                          {med.quantite}
                        </span>
                      </TableCell>
                      <TableCell>{formatFCFA(med.prixVente)}</TableCell>
                      <TableCell>{format(new Date(med.dateExpiration), 'dd/MM/yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(med.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
