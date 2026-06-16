import { Layout } from "@/components/layout";

export default function Clients() {
  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground">Gestion de la clientèle</p>
        </div>
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <p>Fonctionnalité en cours de développement.</p>
        </div>
      </div>
    </Layout>
  );
}
