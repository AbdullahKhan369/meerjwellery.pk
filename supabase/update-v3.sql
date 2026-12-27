-- Run once in Supabase SQL Editor, after schema.sql. Safe to run again.
alter table public.categories add column if not exists show_on_home boolean not null default false;

create or replace function public.delete_order(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  -- not yet shipped: cancel first so the status trigger returns stock and coupon use
  update public.orders set status = 'cancelled' where id = p_id and status in ('new','confirmed','packed');
  delete from public.orders where id = p_id;
end $$;
revoke all on function public.delete_order(uuid) from public, anon;
grant execute on function public.delete_order(uuid) to authenticated;
