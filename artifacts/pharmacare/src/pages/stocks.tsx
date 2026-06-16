import { Layout } from "@/components/layout";

export default function Stocks() {
  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Stocks</h1>
          <p className="text-muted-foreground">Mouvements de stock et alertes</p>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <p>Fonctionnalité en cours de développement.</p>
        </div>
      </div>
    </Layout>
  );
}
