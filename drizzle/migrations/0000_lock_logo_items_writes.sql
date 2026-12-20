DROP POLICY IF EXISTS "Admins can delete logo items" ON public.logo_items;
DROP POLICY IF EXISTS "Admins can update logo items" ON public.logo_items;
DROP POLICY IF EXISTS "Admins can insert logo items" ON public.logo_items;
REVOKE INSERT, UPDATE, DELETE ON public.logo_items FROM anon, authenticated;