import { AuthCard } from "./auth-card";

// Shown for a moment while a sign-in page reads who is signed in.
export function AuthCardLoading() {
  return (
    <AuthCard title="One moment">
      <p role="status" className="text-muted-foreground">
        Loading…
      </p>
    </AuthCard>
  );
}
