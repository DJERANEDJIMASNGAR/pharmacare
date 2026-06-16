import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { 
  LayoutDashboard, 
  Pill, 
  ArrowRightLeft, 
  ShoppingCart, 
  Users, 
  Truck, 
  ShieldAlert, 
  LogOut,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navigation = [
    { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "pharmacien", "caissier"] },
    { name: "Médicaments", href: "/medicaments", icon: Pill, roles: ["admin", "pharmacien"] },
    { name: "Stocks", href: "/stocks", icon: ArrowRightLeft, roles: ["admin", "pharmacien"] },
    { name: "Ventes", href: "/ventes", icon: ShoppingCart, roles: ["admin", "caissier"] },
    { name: "Clients", href: "/clients", icon: Users, roles: ["admin", "caissier"] },
    { name: "Fournisseurs", href: "/fournisseurs", icon: Truck, roles: ["admin", "pharmacien"] },
    { name: "Utilisateurs", href: "/utilisateurs", icon: ShieldAlert, roles: ["admin"] },
  ];

  const filteredNav = navigation.filter(item => user && item.roles.includes(user.role));

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-sidebar border-r">
      <div className="flex h-14 items-center border-b px-4">
        <div className="flex items-center gap-2 font-bold text-primary text-xl">
          <Pill className="h-6 w-6" />
          <span>PharmaCare</span>
        </div>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid items-start px-2 text-sm font-medium">
          {filteredNav.map((item) => (
            <Link key={item.name} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${location.startsWith(item.href) ? "bg-secondary text-primary font-semibold" : ""}`}>
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto border-t p-4">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium">{user?.nom}</p>
            <p className="truncate text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => logout()} title="Déconnexion">
            <LogOut className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-sidebar md:block">
        <SidebarContent />
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0 w-[280px]">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <div className="font-semibold text-lg flex items-center gap-2 text-primary">
            <Pill className="h-5 w-5" />
            <span>PharmaCare</span>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-slate-50/50 dark:bg-slate-900/50 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
