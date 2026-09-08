import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DevAuthGate from "@/components/dev-auth-gate";
import { AuthProvider } from "@/hooks/use-auth";
import LivingBook from "@/pages/living-book";
import Analytics from "@/pages/analytics";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LivingBook} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const app = (
    <TooltipProvider>
      <Toaster />
      <Router />
    </TooltipProvider>
  );

  return (
    <QueryClientProvider client={queryClient}>
      {import.meta.env.DEV ? (
        <AuthProvider>
          <DevAuthGate>{app}</DevAuthGate>
        </AuthProvider>
      ) : (
        app
      )}
    </QueryClientProvider>
  );
}

export default App;
