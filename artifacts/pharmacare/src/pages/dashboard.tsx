import { useGetDashboardStats, useGetVentesEvolution, useGetTopMedicaments, useGetCategoriesRepartition } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatFCFA } from "@/lib/utils";
import { Pill, Banknote, Users, Truck, AlertTriangle, ArrowUpRight } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: evolution, isLoading: evolutionLoading } = useGetVentesEvolution();
  const { data: topMedicaments, isLoading: topMedicamentsLoading } = useGetTopMedicaments();
  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesRepartition();

  const COLORS = ['#164e63', '#1e3a8a', '#1e40af', '#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa'];

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-muted-foreground">Aperçu général de l'activité de la pharmacie</p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold whitespace-nowrap">{statsLoading ? "-" : <>{new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(stats?.chiffreAffaires ?? 0)} <span className="text-sm font-medium text-muted-foreground">FCFA</span></>}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ventes</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.totalVentes}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Médicaments</CardTitle>
              <Pill className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.totalMedicaments}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alertes Stock</CardTitle>
              <AlertTriangle className={`h-4 w-4 ${stats?.alertesStock ? 'text-destructive' : 'text-muted-foreground'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats?.alertesStock ? 'text-destructive' : ''}`}>{statsLoading ? "-" : stats?.alertesStock}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.totalClients}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fournisseurs</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "-" : stats?.totalFournisseurs}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Evolution Chart */}
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Évolution des ventes</CardTitle>
              <CardDescription>Chiffre d'affaires des 30 derniers jours</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              {!evolutionLoading && evolution && evolution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolution} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{fontSize: 12}} tickMargin={10} stroke="#888888" />
                    <YAxis tickFormatter={(value) => new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(Number(value))} tick={{fontSize: 12}} stroke="#888888" />
                    <Tooltip formatter={(value) => [formatFCFA(value as number), "Montant"]} labelStyle={{color: 'black'}} />
                    <Line type="monotone" dataKey="montant" stroke="#0e7490" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">Aucune donnée disponible</div>
              )}
            </CardContent>
          </Card>

          {/* Categories Pie */}
          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Répartition par Catégorie</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {!categoriesLoading && categories && categories.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="nombre"
                      nameKey="categorie"
                    >
                      {categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value} items`, name]} />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{fontSize: "12px"}}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">Aucune donnée disponible</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Medicaments */}
        <Card>
          <CardHeader>
            <CardTitle>Top Médicaments Vendus</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {!topMedicamentsLoading && topMedicaments && topMedicaments.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topMedicaments} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="nom" type="category" tick={{fontSize: 12}} width={90} />
                  <Tooltip formatter={(value) => [value, "Quantité"]} cursor={{fill: 'transparent'}} />
                  <Bar dataKey="quantiteVendue" fill="#0e7490" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">Aucune donnée disponible</div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
