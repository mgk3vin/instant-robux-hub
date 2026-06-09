import { useEffect, useState } from "react";
import { ExternalLink, FileText, XCircle } from "lucide-react";
import { BrandLoader } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

function isImageProof(path: string) {
  return /\.(png|jpe?g|gif|webp|bmp)$/i.test(path);
}

function isPdfProof(path: string) {
  return /\.pdf$/i.test(path);
}

export function PaymentProofViewer({
  path,
  removable = false,
  onRemove,
}: {
  path: string | null;
  removable?: boolean;
  onRemove?: () => void;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!path) {
      setSignedUrl(null);
      return;
    }

    let active = true;
    setLoading(true);
    supabase.storage
      .from("payment-proofs")
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (active) setSignedUrl(data?.signedUrl ?? null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path]);

  if (!path) {
    return <p className="text-sm text-muted-foreground">No proof uploaded yet.</p>;
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <BrandLoader className="h-4 w-4" /> Loading proof...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {signedUrl && isImageProof(path) ? (
        <a href={signedUrl} target="_blank" rel="noreferrer" className="block">
          <img
            src={signedUrl}
            alt="Payment proof"
            className="max-h-72 w-full rounded-lg border border-border/60 object-contain"
          />
        </a>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-background/50 p-3">
          <FileText className="h-5 w-5 text-primary" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">
              {isPdfProof(path) ? "PDF proof" : "Uploaded proof"}
            </div>
            <div className="truncate text-xs text-muted-foreground">{path}</div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {signedUrl && (
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={signedUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-3.5 w-3.5" /> Open proof
            </a>
          </Button>
        )}
        {removable && onRemove && (
          <Button type="button" variant="outline" size="sm" onClick={onRemove}>
            <XCircle className="h-3.5 w-3.5" /> Remove
          </Button>
        )}
      </div>
    </div>
  );
}
