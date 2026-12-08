// The home page. Only a fully signed-in person reaches it: the proxy sends
// everyone else to /sign-in (src/features/auth/access-rules.ts).
//
// It is a placeholder until the signed-in home is built, when this file moves
// to src/app/(app)/.
export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-muted px-4 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        Primeway StaffHub
      </h1>
      <p className="text-muted-foreground">
        Staff recruitment and compliance for Primeway Care.
      </p>
    </main>
  );
}
