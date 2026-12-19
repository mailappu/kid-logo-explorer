import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLogoUrl } from "@/lib/logo";
import { cn } from "@/lib/utils";
import type { LogoItem } from "@/types/logo";

interface LogoImageProps {
  logo: LogoItem;
  className?: string | undefined;
}

// The keyed child resets retries and loading state when the logo changes.
export const LogoImage = ({ logo, className }: LogoImageProps) => (
  <LoadingLogo key={getLogoUrl(logo)} logo={logo} className={className} />
);

const LoadingLogo = ({ logo, className }: LogoImageProps) => {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">("loading");
  const imageRef = useRef<HTMLImageElement>(null);
  const baseUrl = getLogoUrl(logo);
  const src = attempt === 0 ? baseUrl : `${baseUrl}&retry=${attempt}`;

  const handleFailure = () => {
    if (attempt === 0) {
      setAttempt(1);
      setStatus("loading");
    } else {
      setStatus("failed");
    }
  };

  useEffect(() => {
    if (status !== "loading") return;
    // Cached images can finish before React attaches the load listener.
    if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) {
      setStatus("loaded");
      return;
    }
    const timeout = window.setTimeout(() => {
      if (attempt === 0) setAttempt(1);
      else setStatus("failed");
    }, 15000);
    return () => window.clearTimeout(timeout);
  }, [attempt, status]);

  return (
    <div className="relative flex w-full items-center justify-center" aria-busy={status === "loading"}>
      {status !== "failed" && (
        <img
          key={src}
          ref={imageRef}
          src={src}
          alt={logo.name}
          className={cn(className, status === "loading" && "invisible")}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth > 0) setStatus("loaded");
            else handleFailure();
          }}
          onError={handleFailure}
        />
      )}
      {status === "loading" && (
        <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-primary">
          <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" />
          <span>Loading logo...</span>
        </div>
      )}
      {status === "failed" && (
        <div role="alert" className="text-center space-y-3">
          <p className="text-muted-foreground">This logo couldn’t load. Please try again.</p>
          <Button type="button" onClick={() => { setAttempt((value) => value + 1); setStatus("loading"); }}>
            Retry logo
          </Button>
        </div>
      )}
    </div>
  );
};
