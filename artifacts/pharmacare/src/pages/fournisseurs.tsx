import { Layout } from "@/components/layout";

export default function Fournisseurs() {
  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fournisseurs</h1>
          <p className="text-muted-foreground">Gestion des fournisseurs de la pharmacie</p>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <p>Fonctionnalité en cours de développement.</p>
        </div>
      </div>
    </Layout>
  );
}
