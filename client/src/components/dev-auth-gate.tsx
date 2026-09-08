import { useState } from "react";
import AuthModal from "@/components/auth-modal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export default function DevAuthGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Checking development access…</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <section className="w-full max-w-md rounded-lg border bg-card p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold">Development Access</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Log in to test the development version of the app.
          </p>
          <Button className="mt-6 w-full" onClick={() => setIsAuthModalOpen(true)}>
            Log in
          </Button>
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            defaultTab="login"
          />
        </section>
      </main>
    );
  }

  return <>{children}</>;
}