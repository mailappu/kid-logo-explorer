import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Chrome/Edge event that lets a page open the browser's own install prompt. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "ios-safari" | "ios-other" | "other";

function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia("(display-mode: standalone)").matches;
}

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac, so touch support tells them apart.
  const isIos = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!isIos) return "other";
  // Chrome, Firefox, Edge and other browsers on iPhone name themselves; Safari does not.
  return /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua) ? "ios-other" : "ios-safari";
}

export function InstallAppButton({ className }: { className?: string }) {
  // Hidden until the browser has been checked, so server and first client render match.
  const [visible, setVisible] = useState(false);
  const [platform, setPlatform] = useState<Platform>("other");
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    setPlatform(detectPlatform());
    setVisible(true);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setHelpOpen(false);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleClick = useCallback(async () => {
    if (!installEvent) {
      setHelpOpen(true);
      return;
    }
    // The browser allows each prompt event to be used only once.
    setInstallEvent(null);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setVisible(false);
    } catch {
      setHelpOpen(true);
    }
  }, [installEvent]);

  if (!visible) return null;

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={handleClick}
        className={cn(
          "rounded-full bg-gradient-primary font-bold text-white shadow-lg hover:opacity-90",
          className,
        )}
      >
        <Download className="h-4 w-4" aria-hidden />
        Install App
      </Button>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Install Find The Airline</DialogTitle>
            <DialogDescription>
              Add the app to your home screen and open it like any other app.
            </DialogDescription>
          </DialogHeader>
          {platform === "ios-safari" ? (
            <ol className="list-decimal space-y-2 pl-5 text-base">
              <li>
                Tap the <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li>
                Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
              </li>
            </ol>
          ) : platform === "ios-other" ? (
            <>
              <ol className="list-decimal space-y-2 pl-5 text-base">
                <li>
                  Tap the <strong>Share</strong> button next to the address bar.
                </li>
                <li>
                  Scroll down and choose <strong>Add to Home Screen</strong>, then tap{" "}
                  <strong>Add</strong>.
                </li>
              </ol>
              <p className="text-sm text-muted-foreground">
                Can&apos;t see that option? Open this page in Safari and do the same there.
              </p>
            </>
          ) : (
            <ol className="list-decimal space-y-2 pl-5 text-base">
              <li>
                Open your browser&apos;s menu (<strong>⋮</strong> or <strong>⋯</strong>).
              </li>
              <li>
                Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </li>
              <li>Confirm to add it.</li>
            </ol>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
