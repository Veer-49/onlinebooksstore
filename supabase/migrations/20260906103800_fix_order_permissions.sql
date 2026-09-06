-- Grant execute permission on place_order_for_user to authenticated users
REVOKE EXECUTE ON FUNCTION public.place_order_for_user(UUID, JSONB, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_order_for_user(UUID, JSONB, TEXT, TEXT, TEXT) TO authenticated, service_role;
