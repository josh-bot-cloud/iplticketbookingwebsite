create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  home_team text not null,
  home_code text not null check (home_code ~ '^[A-Z]{2,4}$'),
  away_team text not null,
  away_code text not null check (away_code ~ '^[A-Z]{2,4}$'),
  match_date timestamptz not null,
  venue text not null,
  city text not null,
  total_seats integer not null check (total_seats > 0),
  available_seats integer not null check (
    available_seats >= 0 and available_seats <= total_seats
  ),
  general_price integer not null check (general_price > 0),
  premium_price integer not null check (premium_price > 0),
  vip_price integer not null check (vip_price > 0),
  created_at timestamptz not null default now(),
  constraint matches_different_teams check (home_code <> away_code)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete restrict,
  customer_name text not null check (length(btrim(customer_name)) between 2 and 80),
  customer_email text not null check (
    length(customer_email) <= 254 and customer_email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  ),
  customer_phone text not null check (customer_phone ~ '^[0-9+() -]{7,20}$'),
  ticket_count integer not null check (ticket_count between 1 and 5),
  stand_category text not null check (
    stand_category in ('General Stand', 'Premium Stand', 'VIP Stand')
  ),
  unit_price integer not null check (unit_price > 0),
  total_price integer not null check (total_price = unit_price * ticket_count),
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Matches are readable by everyone" on public.matches;
create policy "Matches are readable by everyone"
  on public.matches for select
  to anon, authenticated
  using (true);

grant select on public.matches to anon, authenticated;
revoke all on public.bookings from public, anon, authenticated;

create or replace function public.book_tickets(
  p_match_id uuid,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_ticket_count integer,
  p_stand_category text
)
returns table (
  booking_id uuid,
  match_id uuid,
  ticket_count integer,
  stand_category text,
  unit_price integer,
  total_price integer,
  available_seats integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking_id uuid;
  v_unit_price integer;
  v_total_price integer;
  v_available_seats integer;
begin
  if p_ticket_count is null or p_ticket_count < 1 or p_ticket_count > 5 then
    raise exception 'Ticket quantity must be between 1 and 5.';
  end if;

  if p_customer_name is null or length(btrim(p_customer_name)) not between 2 and 80 then
    raise exception 'Enter a name between 2 and 80 characters.';
  end if;

  if p_customer_email is null
    or length(p_customer_email) > 254
    or p_customer_email !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  then
    raise exception 'Enter a valid email address.';
  end if;

  if p_customer_phone is null or p_customer_phone !~ '^[0-9+() -]{7,20}$' then
    raise exception 'Enter a valid phone number.';
  end if;

  if p_stand_category is null
    or p_stand_category not in ('General Stand', 'Premium Stand', 'VIP Stand')
  then
    raise exception 'Choose a valid stand category.';
  end if;

  update public.matches as m
  set available_seats = m.available_seats - p_ticket_count
  where m.id = p_match_id
    and m.available_seats >= p_ticket_count
  returning
    case p_stand_category
      when 'General Stand' then m.general_price
      when 'Premium Stand' then m.premium_price
      else m.vip_price
    end,
    m.available_seats
  into v_unit_price, v_available_seats;

  if not found then
    raise exception 'This match does not exist or has insufficient seats.';
  end if;

  v_total_price := v_unit_price * p_ticket_count;

  insert into public.bookings (
    match_id,
    customer_name,
    customer_email,
    customer_phone,
    ticket_count,
    stand_category,
    unit_price,
    total_price
  )
  values (
    p_match_id,
    btrim(p_customer_name),
    btrim(p_customer_email),
    btrim(p_customer_phone),
    p_ticket_count,
    p_stand_category,
    v_unit_price,
    v_total_price
  )
  returning id into v_booking_id;

  return query
  select
    v_booking_id,
    p_match_id,
    p_ticket_count,
    p_stand_category,
    v_unit_price,
    v_total_price,
    v_available_seats;
end;
$$;

revoke all on function public.book_tickets(uuid, text, text, text, integer, text) from public;
grant execute on function public.book_tickets(uuid, text, text, text, integer, text)
  to anon, authenticated;

insert into public.matches (
  home_team, home_code, away_team, away_code, match_date, venue, city,
  total_seats, available_seats, general_price, premium_price, vip_price
)
select
  sample.home_team, sample.home_code, sample.away_team, sample.away_code,
  sample.match_date, sample.venue, sample.city,
  sample.total_seats, sample.available_seats, sample.general_price,
  sample.premium_price, sample.vip_price
from (values
  ('Royal Challengers Bengaluru', 'RCB', 'Mumbai Indians', 'MI', '2027-04-10 14:00:00+00'::timestamptz, 'M. Chinnaswamy Stadium', 'Bengaluru', 40000, 40000, 1500, 2800, 4500),
  ('Chennai Super Kings', 'CSK', 'Kolkata Knight Riders', 'KKR', '2027-04-11 14:00:00+00'::timestamptz, 'M. A. Chidambaram Stadium', 'Chennai', 38000, 38000, 1500, 2800, 4500),
  ('Rajasthan Royals', 'RR', 'Sunrisers Hyderabad', 'SRH', '2027-04-12 10:00:00+00'::timestamptz, 'Sawai Mansingh Stadium', 'Jaipur', 30000, 30000, 1500, 2800, 4500),
  ('Sunrisers Hyderabad', 'SRH', 'Chennai Super Kings', 'CSK', '2027-04-14 14:00:00+00'::timestamptz, 'Rajiv Gandhi International Stadium', 'Hyderabad', 39000, 39000, 1500, 2800, 4500),
  ('Kolkata Knight Riders', 'KKR', 'Royal Challengers Bengaluru', 'RCB', '2027-04-15 14:00:00+00'::timestamptz, 'Eden Gardens', 'Kolkata', 68000, 68000, 1500, 2800, 4500),
  ('Mumbai Indians', 'MI', 'Rajasthan Royals', 'RR', '2027-04-16 14:00:00+00'::timestamptz, 'Wankhede Stadium', 'Mumbai', 33000, 33000, 1500, 2800, 4500)
) as sample(
  home_team, home_code, away_team, away_code, match_date, venue, city,
  total_seats, available_seats, general_price, premium_price, vip_price
)
where not exists (
  select 1
  from public.matches as existing
  where existing.home_code = sample.home_code
    and existing.away_code = sample.away_code
    and existing.match_date = sample.match_date
);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;
end;
$$;
