-- Skema Database Supabase Bagian Pembeli (Jovanov) - KantinKita
-- Jalankan isi file ini di menu SQL Editor pada dashboard project Supabase.

-- 1. Tabel Keranjang
create table if not exists public.keranjang (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  menu_id text not null,
  nama_menu text not null,
  kantin text,
  harga_satuan integer not null check (harga_satuan >= 0),
  jumlah integer not null check (jumlah > 0),
  custom_order jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_keranjang_user_id on public.keranjang(user_id);

-- 2. Tabel Pesanan
create table if not exists public.pesanan (
  id text primary key, -- format: KK-timestamp
  user_id uuid references auth.users(id) on delete set null,
  nama_pemesan text not null,
  no_hp text not null,
  catatan text,
  subtotal integer not null check (subtotal >= 0),
  total_pembayaran integer not null check (total_pembayaran >= 0),
  status text not null default 'Menunggu Konfirmasi'
    check (status in ('Menunggu Konfirmasi', 'Sedang Diproses', 'Siap Diambil', 'Selesai', 'Dibatalkan')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pesanan_user_id on public.pesanan(user_id);
create index if not exists idx_pesanan_status on public.pesanan(status);

-- 3. Tabel Detail Pesanan
create table if not exists public.detail_pesanan (
  id uuid primary key default gen_random_uuid(),
  pesanan_id text not null references public.pesanan(id) on delete cascade,
  menu_id text not null,
  nama_menu text not null,
  kantin text,
  harga_satuan integer not null check (harga_satuan >= 0),
  jumlah integer not null check (jumlah > 0),
  subtotal integer not null check (subtotal >= 0),
  custom_order jsonb not null default '{}'::jsonb
);

create index if not exists idx_detail_pesanan_pesanan_id on public.detail_pesanan(pesanan_id);

-- 4. Tabel Pembayaran
create table if not exists public.pembayaran (
  id uuid primary key default gen_random_uuid(),
  pesanan_id text not null references public.pesanan(id) on delete cascade,
  metode text not null check (metode in ('Tunai - Bayar di Kantin', 'QRIS')),
  status_pembayaran text not null default 'Menunggu Pembayaran',
  jumlah integer not null check (jumlah >= 0),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_pembayaran_pesanan_id on public.pembayaran(pesanan_id);

-- Aktifkan Row Level Security (RLS) secara default di semua tabel
alter table public.keranjang enable row level security;
alter table public.pesanan enable row level security;
alter table public.detail_pesanan enable row level security;
alter table public.pembayaran enable row level security;