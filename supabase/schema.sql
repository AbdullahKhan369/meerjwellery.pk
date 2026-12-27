-- Jewellery store schema. Run ONCE in Supabase > SQL Editor on a fresh project.
-- Money = whole PKR (integer). All prices/totals are decided by the database, never by the browser.
begin;

create type order_status as enum ('new','confirmed','packed','shipped','delivered','cancelled','returned');

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.admins where user_id = (select auth.uid())) $$;

create table categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references categories(id) on delete restrict,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  price int not null check (price > 0),
  sale_price int,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sale_price is null or (sale_price > 0 and sale_price < price))
);
-- every product needs at least one variant (use 'Standard')
create table variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null default 'Standard',
  sku text unique,
  stock int not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  sort_order int not null default 0,
  unique (product_id, name)
);
create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references variants(id) on delete set null,
  url text not null,
  alt text not null default '',
  sort_order int not null default 0
);
create table coupons (
  code text primary key check (code = upper(code)),
  type text not null check (type in ('percent','fixed')),
  value int not null check (value > 0),
  min_subtotal int not null default 0 check (min_subtotal >= 0),
  max_uses int check (max_uses > 0),
  used_count int not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  check (type <> 'percent' or value <= 90)
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity (start with 1001) unique,
  token uuid not null default gen_random_uuid() unique,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text,
  subtotal int not null default 0,
  discount int not null default 0,
  delivery_fee int not null default 0,
  total int not null default 0,
  coupon_code text references coupons(code) on update cascade on delete set null,
  status order_status not null default 'new',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references variants(id) on delete set null,
  product_name text not null,   -- snapshot: stays correct if product changes
  variant_name text not null,
  unit_price int not null,
  qty int not null check (qty > 0)
);
create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  rating int not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 1000),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create table banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text not null,
  mobile_image_url text,
  link text,
  sort_order int not null default 0,
  is_active boolean not null default true
);
create table pages (slug text primary key, title text not null, body text not null default '');
create table settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Store Name',
  whatsapp text not null default '920000000000',
  delivery_fee int not null default 250 check (delivery_fee >= 0),
  free_delivery_over int check (free_delivery_over >= 0),
  announcement text,
  instagram text,
  facebook text
);
insert into settings default values;
insert into pages(slug,title) values ('about','About us'),('shipping','Shipping'),('returns','Returns & exchange'),('privacy','Privacy'),('size-guide','Size guide');

create index on categories(parent_id);
create index on products(category_id);
create index on products(status, created_at desc);
create index on variants(product_id);
create index on product_images(product_id, sort_order);
create index on orders(status, created_at desc);
create index on orders(phone, created_at desc);
create index on order_items(order_id);
create index on reviews(product_id) where is_approved;

create or replace function touch() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on products for each row execute function touch();
create trigger orders_touch before update on orders for each row execute function touch();

-- cancel/return puts stock back exactly once; closed orders cannot be reopened
create or replace function order_status_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.status in ('cancelled','returned') then
    raise exception 'Closed order cannot change status';
  end if;
  if new.status in ('cancelled','returned') then
    update public.variants v set stock = v.stock + i.qty
      from public.order_items i where i.order_id = old.id and i.variant_id = v.id;
    if new.status = 'cancelled' and old.coupon_code is not null then
      update public.coupons set used_count = greatest(used_count - 1, 0) where code = old.coupon_code;
    end if;
  end if;
  return new;
end $$;
create trigger orders_status before update of status on orders
  for each row when (old.status is distinct from new.status) execute function order_status_guard();

create or replace function coupon_discount(p_code text, p_subtotal int) returns int
language sql stable security definer set search_path = '' as $$
  select case when c.type = 'percent' then p_subtotal * c.value / 100 else least(c.value, p_subtotal) end
  from public.coupons c
  where c.code = upper(trim(p_code)) and c.is_active
    and p_subtotal >= c.min_subtotal
    and (c.starts_at is null or c.starts_at <= now())
    and (c.ends_at is null or c.ends_at > now())
    and (c.max_uses is null or c.used_count < c.max_uses)
$$;

-- THE ONLY way a customer can create an order
-- p = {name, phone, city, address, notes?, coupon?, items:[{variant_id, qty}]}
create or replace function place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_phone text := regexp_replace(coalesce(p->>'phone',''), '[\s-]', '', 'g');
  v_code text := nullif(upper(trim(p->>'coupon')), '');
  v_order public.orders;
  v_sub int := 0; v_disc int := 0; v_fee int;
  r record;
begin
  v_phone := regexp_replace(v_phone, '^(\+92|0092|92)', '0');
  if v_phone !~ '^03[0-9]{9}$' then raise exception 'Enter a valid mobile number (03XXXXXXXXX)'; end if;
  if char_length(trim(coalesce(p->>'name',''))) not between 2 and 80 then raise exception 'Enter your name'; end if;
  if char_length(trim(coalesce(p->>'city',''))) not between 2 and 60 then raise exception 'Enter your city'; end if;
  if char_length(trim(coalesce(p->>'address',''))) not between 8 and 300 then raise exception 'Enter your full address'; end if;
  if char_length(coalesce(p->>'notes','')) > 500 then raise exception 'Note is too long'; end if;
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') not between 1 and 50 then
    raise exception 'Cart is empty or too large';
  end if;

  perform pg_advisory_xact_lock(hashtext(v_phone));
  if (select count(*) from public.orders where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many orders from this number. Please try later';
  end if;

  insert into public.orders(customer_name, phone, city, address, notes)
  values (trim(p->>'name'), v_phone, trim(p->>'city'), trim(p->>'address'), nullif(trim(p->>'notes'),''))
  returning * into v_order;

  -- lock variant rows in id order: two buyers cannot deadlock or oversell
  perform 1 from public.variants where id in
    (select (x->>'variant_id')::uuid from jsonb_array_elements(p->'items') x)
    order by id for update;

  for r in
    select c.variant_id, c.qty, v.name as vname, v.stock, v.is_active, pr.id as pid, pr.name as pname,
           pr.status, coalesce(pr.sale_price, pr.price) as unit
    from (select (x->>'variant_id')::uuid as variant_id, sum((x->>'qty')::int)::int as qty
          from jsonb_array_elements(p->'items') x group by 1) c
    left join public.variants v on v.id = c.variant_id
    left join public.products pr on pr.id = v.product_id
  loop
    if r.pid is null or r.status <> 'active' or not r.is_active then
      raise exception 'An item in your cart is no longer available';
    end if;
    if r.qty is null or r.qty not between 1 and 20 then raise exception 'Invalid quantity'; end if;
    if r.stock < r.qty then raise exception 'Only % left of %', r.stock, r.pname; end if;
    update public.variants set stock = stock - r.qty where id = r.variant_id;
    insert into public.order_items(order_id, product_id, variant_id, product_name, variant_name, unit_price, qty)
    values (v_order.id, r.pid, r.variant_id, r.pname, r.vname, r.unit, r.qty);
    v_sub := v_sub + r.unit * r.qty;
  end loop;

  if v_code is not null then
    perform 1 from public.coupons where code = v_code for update;
    v_disc := public.coupon_discount(v_code, v_sub);
    if v_disc is null then raise exception 'Coupon is not valid for this order'; end if;
    update public.coupons set used_count = used_count + 1 where code = v_code;
  end if;

  select case when free_delivery_over is not null and v_sub - v_disc >= free_delivery_over then 0 else delivery_fee end
    into v_fee from public.settings where id = 1;

  update public.orders set subtotal = v_sub, discount = v_disc, delivery_fee = v_fee,
    total = v_sub - v_disc + v_fee, coupon_code = v_code
  where id = v_order.id returning * into v_order;

  return jsonb_build_object('order_no', v_order.order_no, 'token', v_order.token, 'total', v_order.total);
end $$;

-- success page: secret token. tracking page: order number + phone. No address is returned.
create or replace function order_view(o public.orders) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('order_no', o.order_no, 'status', o.status, 'created_at', o.created_at,
    'subtotal', o.subtotal, 'discount', o.discount, 'delivery_fee', o.delivery_fee, 'total', o.total,
    'items', (select jsonb_agg(jsonb_build_object('name', product_name, 'variant', variant_name, 'qty', qty, 'unit_price', unit_price))
              from public.order_items where order_id = o.id))
$$;
create or replace function get_order(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as
$$ select public.order_view(o) from public.orders o where o.token = p_token $$;
create or replace function track_order(p_order_no bigint, p_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.order_view(o) from public.orders o
  where o.order_no = p_order_no
    and o.phone = regexp_replace(regexp_replace(p_phone,'[\s-]','','g'), '^(\+92|0092|92)', '0')
$$;

-- ===== Row Level Security =====
do $$ declare t text; begin
  foreach t in array array['admins','categories','products','variants','product_images','coupons','orders','order_items','reviews','banners','pages','settings']
  loop execute format('alter table public.%I enable row level security', t); end loop;
end $$;

create policy "see own admin row" on admins for select to authenticated using (user_id = (select auth.uid()));

do $$ declare t text; begin
  foreach t in array array['categories','products','variants','product_images','coupons','reviews','banners','pages','settings']
  loop execute format('create policy "admin all" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t); end loop;
end $$;
-- orders are never inserted or deleted from the client, even by admin (cancel instead)
create policy "admin read" on orders for select to authenticated using ((select is_admin()));
create policy "admin update" on orders for update to authenticated using ((select is_admin())) with check ((select is_admin()));
create policy "admin read" on order_items for select to authenticated using ((select is_admin()));

create policy "public read" on categories for select to anon, authenticated using (is_active);
create policy "public read" on products for select to anon, authenticated using (status = 'active');
create policy "public read" on variants for select to anon, authenticated
  using (is_active and exists (select 1 from products p where p.id = product_id and p.status = 'active'));
create policy "public read" on product_images for select to anon, authenticated
  using (exists (select 1 from products p where p.id = product_id and p.status = 'active'));
create policy "public read" on banners for select to anon, authenticated using (is_active);
create policy "public read" on pages for select to anon, authenticated using (true);
create policy "public read" on settings for select to anon, authenticated using (true);
create policy "public read" on reviews for select to anon, authenticated using (is_approved);
create policy "public write" on reviews for insert to anon, authenticated
  with check (not is_approved and exists (select 1 from products p where p.id = product_id and p.status = 'active'));

-- ===== Grants (explicit, so Data API access does not depend on project defaults) =====
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on categories, products, variants, product_images, banners, pages, settings, reviews to anon;
grant insert (product_id, name, rating, body) on reviews to anon;
grant select, insert, update, delete on categories, products, variants, product_images, coupons, reviews, banners, pages, settings to authenticated;
grant select on admins, orders, order_items to authenticated;
grant update (status, admin_note, customer_name, phone, city, address) on orders to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function is_admin() to anon, authenticated;
grant execute on function place_order(jsonb), get_order(uuid), track_order(bigint, text), coupon_discount(text, int) to anon, authenticated;

-- ===== Storage =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
create policy "media admin read" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));

commit;

-- AFTER running: Supabase > Authentication > Add user (your email + password), then run:
--   insert into admins select id from auth.users where email = 'YOU@EXAMPLE.COM';
-- Also turn OFF "Allow new users to sign up" in Authentication settings.
