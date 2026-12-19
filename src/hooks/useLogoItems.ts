import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { LogoItem } from "@/types/logo";
import { getLogoUrl } from "@/lib/logo";

interface UseLogoItemsOptions {
  category?: string;
  preload?: boolean;
}

const EMPTY_LOGOS: LogoItem[] = [];

export const useLogoItems = ({
  category = "airline",
  preload = true,
}: UseLogoItemsOptions = {}) => {
  const { toast } = useToast();
  const { data: logoItems = EMPTY_LOGOS, isLoading, error, refetch } = useQuery({
    queryKey: ["logo-items", category],
    staleTime: 5 * 60 * 1000,
    retry: 2,
    queryFn: async ({ signal }): Promise<LogoItem[]> => {
      const logos: LogoItem[] = [];
      let total = Infinity;
      while (logos.length < total) {
        const { data, error: queryError, count } = await supabase
          .from("logo_items")
          .select("id,name,logo_image_url,updated_at,category,is_active,created_at", { count: "exact" })
          .eq("is_active", true)
          .eq("category", category)
          .order("id")
          .range(logos.length, logos.length + 499)
          .abortSignal(signal);
        if (queryError) throw queryError;
        if (!data?.length) break;
        logos.push(...data);
        total = count ?? Infinity;
      }
      return logos;
    },
  });

  useEffect(() => {
    if (!error) return;
    toast({
      title: "Error loading logos",
      description: "Could not load airline logos. Please try again.",
      variant: "destructive",
    });
  }, [error, toast]);

  // Limit background requests so they don't crowd out the visible logo.
  useEffect(() => {
    if (!preload || !logoItems.length) return;
    let cancelled = false;
    let nextIndex = 0;
    const pending = new Set<() => void>();
    const worker = async () => {
      while (!cancelled && nextIndex < logoItems.length) {
        const item = logoItems[nextIndex++];
        if (!item) break;
        await new Promise<void>((resolve) => {
          const img = new Image();
          const finish = () => {
            window.clearTimeout(timeout);
            img.onload = null;
            img.onerror = null;
            pending.delete(finish);
            resolve();
          };
          const timeout = window.setTimeout(finish, 15000);
          pending.add(finish);
          img.onload = finish;
          img.onerror = finish;
          img.fetchPriority = "low";
          img.src = getLogoUrl(item);
        });
      }
    };
    for (let i = 0; i < Math.min(4, logoItems.length); i++) void worker();
    return () => {
      cancelled = true;
      pending.forEach((finish) => finish());
    };
  }, [logoItems, preload]);

  return { logoItems, isLoading, error, refetch };
};
