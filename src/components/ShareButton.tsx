import { Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { shareContent, type ShareContent } from "@/lib/share";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  label: string;
  content: ShareContent;
  /** Shown when the message was copied because the browser has no share menu. */
  copiedMessage: string;
  className?: string;
}

export const ShareButton = ({ label, content, copiedMessage, className }: ShareButtonProps) => {
  const { toast } = useToast();

  const handleShare = () => {
    void shareContent(content).then((result) => {
      if (result === "copied") toast({ title: copiedMessage });
      if (result === "failed") {
        toast({ title: "Sharing didn't work this time. Try again.", variant: "destructive" });
      }
    });
  };

  return (
    <Button
      type="button"
      size="lg"
      onClick={handleShare}
      className={cn(
        "h-14 px-6 text-lg md:text-xl font-bold bg-white text-primary hover:bg-white/90 shadow-lg",
        className,
      )}
    >
      <Share2 className="w-5 h-5 md:w-6 md:h-6 mr-2" />
      {label}
    </Button>
  );
};
