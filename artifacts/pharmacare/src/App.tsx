import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider, QueryCache } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Medicaments from "@/pages/medicaments";
import MedicamentDetail from "@/pages/medicament-detail";
import Stocks from "@/pages/stocks";
import Fournisseurs from "@/pages/fournisseurs";
import Clients from "@/pages/clients";
import Ventes from "@/pages/ventes";
import Utilisateurs from "@/pages/utilisateurs";
import { Layout } from "@/components/layout";

const VenteDetail = () => <Layout><div>Vente Detail</div></Layout>;

function ProtectedRoute({ component: Component, path }: { component: React.ComponentType; path: string }) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/login");
    return null;
  }

  return <Route path={path} component={Component} />;
}

function AdminRoute({ component: Component, path }: { component: React.ComponentType; path: string }) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (user.role !== "admin") {
    setLocation("/dashboard");
    return null;
  }

  return <Route path={path} component={Component} />;
}

function Router() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (user && (window.location.pathname === "/" || window.location.pathname === "/login" || window.location.pathname === "/register")) {
    setLocation("/dashboard");
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/medicaments" component={Medicaments} />
      <ProtectedRoute path="/medicaments/:id" component={MedicamentDetail} />
      <ProtectedRoute path="/stocks" component={Stocks} />
      <ProtectedRoute path="/fournisseurs" component={Fournisseurs} />
      <ProtectedRoute path="/clients" component={Clients} />
      <ProtectedRoute path="/ventes" component={Ventes} />
      <ProtectedRoute path="/ventes/:id" component={VenteDetail} />
      
      <AdminRoute path="/utilisateurs" component={Utilisateurs} />
      
      <Route path="/">
        {() => {
          if (!user) setLocation("/login");
          else setLocation("/dashboard");
          return null;
        }}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error) => {
      // 401s handled by AuthProvider via axios interceptor
    },
  }),
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
