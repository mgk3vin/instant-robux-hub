import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandLoader, BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/loader-preview")({
  component: LoaderPreview,
});

function LoaderPreview() {
  return (
    <main className="grid min-h-screen place-items-center bg-hero px-4 py-10">
      <Card className="w-full max-w-xl border-border/60 bg-gradient-card p-8 text-center shadow-card-soft">
        <div className="mx-auto mb-8 flex justify-center">
          <BrandLogo />
        </div>
        <div className="flex items-center justify-center gap-8">
          <BrandLoader className="h-8 w-8" />
          <BrandLoader className="h-14 w-14" />
          <BrandLoader className="h-24 w-24" />
        </div>
        <div className="mt-8 rounded-lg border border-border/60 bg-background/45 px-4 py-3 text-sm text-muted-foreground">
          Loader preview active
        </div>
        <div className="mt-6">
          <Button variant="outline" asChild>
            <Link to="/">Back to site</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
