# FoodBridge — Phase 2 Supabase Schema & API Integration Plan

This document defines the PostgreSQL schema, Row-Level Security (RLS) policies, atomic RPCs, and Storage setup for migrating FoodBridge from `localStorage` (`FoodBridgeContext.tsx`) to **Supabase** (free tier: Postgres + Auth + Storage + Realtime).

---

## 1. Database Schema (PostgreSQL)

### `profiles`
Stores Donor, Receiver (NGO), and Volunteer accounts linked to `auth.users`.

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('donor', 'receiver', 'volunteer')),
  organization text,
  phone text not null,
  area text not null,
  verified boolean not null default false,
  fssai_or_reg_id text,
  has_refrigeration boolean default false,
  created_at timestamptz not null default now()
);
```

### `donations`
Maps directly to `DonationItem` in `src/types/foodbridge.ts`.

```sql
create table public.donations (
  id uuid primary key default gen_random_uuid(),
  food_name text not null,
  category text not null,
  quantity integer not null check (quantity > 0),
  unit text not null,
  description text,
  image_url text,
  prepared_at timestamptz not null,
  pickup_deadline timestamptz not null,
  freshness_note text,
  dietary_tags text[] not null default '{}',
  safety_confirmed boolean not null default false,
  location_name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  donor_id uuid not null references public.profiles(id),
  donor_name text not null,
  donor_type text not null,
  contact_phone text not null,
  status text not null default 'Available' check (
    status in (
      'Available',
      'Requested',
      'Accepted',
      'Volunteer Assigned',
      'Collected',
      'Completed',
      'Expired'
    )
  ),
  pickup_mode text check (pickup_mode in ('self', 'volunteer')),
  handover_pin text,
  claimed_by_id uuid references public.profiles(id),
  claimed_by_name text,
  volunteer_id uuid references public.profiles(id),
  volunteer_name text,
  created_at timestamptz not null default now()
);
```

---

## 2. Atomic Claiming (Preventing Double-Claims)

Instead of a client-side `UPDATE`, claiming a donation uses a PostgreSQL RPC so two NGOs cannot claim the same listing simultaneously:

```sql
create or replace function public.claim_donation(
  p_donation_id uuid,
  p_pickup_mode text
)
returns public.donations
language plpgsql
security definer
as $$
declare
  v_user public.profiles;
  v_updated public.donations;
begin
  select * into v_user from public.profiles where id = auth.uid();
  if v_user.id is null then
    raise exception 'Unauthorized';
  end if;

  update public.donations
  set
    status = 'Requested',
    pickup_mode = p_pickup_mode,
    handover_pin = lpad(floor(random() * 9000 + 1000)::text, 4, '0'),
    claimed_by_id = v_user.id,
    claimed_by_name = coalesce(v_user.organization, v_user.name)
  where id = p_donation_id
    and status = 'Available'
    and pickup_deadline > now()
  returning * into v_updated;

  if v_updated.id is null then
    raise exception 'Donation is no longer available';
  end if;

  return v_updated;
end;
$$;
```

---

## 3. Row-Level Security (RLS)

- `profiles`: Users can read public profile fields; users can only `UPDATE` their own row.
- `donations`:
  - `SELECT`: Publicly readable for `Available` listings (where `pickup_deadline > now()`), plus any row where `auth.uid()` is `donor_id`, `claimed_by_id`, or `volunteer_id`.
  - `INSERT`: Authenticated users where `donor_id = auth.uid()` and `safety_confirmed = true`.
  - `UPDATE`: Restricted to `donor_id`, `claimed_by_id`, or `volunteer_id` for valid status transitions.

---

## 4. Storage & Realtime

- **Storage Bucket:** `donation-images` (public read, authenticated upload, max 2 MB, client-side resize to 800px JPEG/WebP before upload).
- **Realtime:** Subscribe to `postgres_changes` on `public.donations` so `ExplorePage` and `MyDonationsPage` update live without page reloads.
