-- Fix permissive RLS policies

-- 1. Drop and recreate expenses insert policy with proper check
DROP POLICY IF EXISTS "Employees can submit expenses" ON public.expenses;
CREATE POLICY "Employees can submit expenses"
ON public.expenses FOR INSERT
TO authenticated
WITH CHECK (
  submitted_by IN (SELECT id FROM public.employees WHERE user_id = auth.uid())
  OR public.has_any_role(auth.uid(), ARRAY['super_admin'::app_role, 'admin'::app_role])
);

-- 2. Drop and recreate inventory transactions insert policy
DROP POLICY IF EXISTS "Staff can create transactions" ON public.inventory_transactions;
CREATE POLICY "Staff can create transactions"
ON public.inventory_transactions FOR INSERT
TO authenticated
WITH CHECK (
  performed_by IN (SELECT id FROM public.employees WHERE user_id = auth.uid())
  OR public.has_any_role(auth.uid(), ARRAY['super_admin'::app_role, 'admin'::app_role, 'manager'::app_role])
);

-- 3. Drop and recreate approval requests insert policy
DROP POLICY IF EXISTS "Users can create approval requests" ON public.approval_requests;
CREATE POLICY "Users can create approval requests"
ON public.approval_requests FOR INSERT
TO authenticated
WITH CHECK (
  requested_by IN (SELECT id FROM public.employees WHERE user_id = auth.uid())
);

-- 4. Drop and recreate notifications insert policy
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
CREATE POLICY "System can create notifications"
ON public.notifications FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  OR public.has_any_role(auth.uid(), ARRAY['super_admin'::app_role, 'admin'::app_role])
);