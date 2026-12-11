-- V3.41: Üs Geliştirme (filo kasası, bağış, 10 seviye)
-- Yalnız EKLEME yapar: iki sütun, bir kayıt tablosu, üç işlev. Var olan veriye dokunmaz; tekrar çalıştırmak zararsızdır.
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run.
--   • filolar.us_seviye (1–10), filolar.kasa (bağışlanan Akçe)
--   • filo_bagis_kayit: kim, ne zaman, ne kadar bağışladı (filonun üyeleri görür)
--   • filo_bagis(miktar): üye bağış yapar (1–100 000). Oyuncunun sunucudaki Akçe bakiyesi (profiles.stats.akce.b) yeterli
--     olmalı; bağış o bakiyeden sunucuda düşülür. (Akçenin bütün harcamalarının sunucuda doğrulanması Mağaza M5'in işi.)
--   • filo_gelistir(): komutan ya da yardımcı; kasa ve filonun toplam TP'si yeterliyse seviye bir artar, bedel kasadan düşer
--   • filo_bagislar(f): son 30 bağış ve en çok bağışlayanlar
-- Seviye bedelleri oyundaki tabloyla (src/js/ag/us-gelistirme.js → US_SEV) aynıdır.

alter table public.filolar add column if not exists us_seviye integer not null default 1;
alter table public.filolar add column if not exists kasa bigint not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'filolar_us_kontrol') then
    alter table public.filolar add constraint filolar_us_kontrol check (us_seviye between 1 and 10 and kasa >= 0);
  end if;
end $$;

create table if not exists public.filo_bagis_kayit (
  id bigserial primary key,
  filo_id uuid not null references public.filolar(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  miktar integer not null check (miktar > 0),
  tur text not null default 'bagis' check (tur in ('bagis','gelistirme')),
  seviye integer,
  created_at timestamptz not null default now()
);
create index if not exists filo_bagis_kayit_f on public.filo_bagis_kayit (filo_id, created_at desc);
alter table public.filo_bagis_kayit enable row level security;
drop policy if exists "bagis okuma" on public.filo_bagis_kayit;
create policy "bagis okuma" on public.filo_bagis_kayit for select to authenticated
  using (exists (select 1 from filo_uyeler u where u.user_id = auth.uid() and u.filo_id = filo_bagis_kayit.filo_id));

create or replace function public.filo_bagis(miktar integer) returns bigint
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); f uuid; bak numeric; yeni bigint;
begin
  if uid is null then raise exception 'giriş gerekli'; end if;
  if miktar is null or miktar < 1 or miktar > 100000 then raise exception 'miktar 1 ile 100 000 arasında olmalı'; end if;
  select filo_id into f from filo_uyeler where user_id = uid; if f is null then raise exception 'filoda değilsin'; end if;
  select coalesce((stats->'akce'->>'b')::numeric, 0) into bak from profiles where id = uid for update;
  if bak < miktar then raise exception 'yetersiz Akçe'; end if;
  update profiles set stats = jsonb_set(coalesce(stats,'{}'::jsonb), '{akce,b}', to_jsonb(bak - miktar)) where id = uid;
  update filolar set kasa = kasa + miktar where id = f returning kasa into yeni;
  insert into filo_bagis_kayit (filo_id, user_id, miktar) values (f, uid, miktar);
  return yeni;
end $$;

create or replace function public.filo_gelistir() returns integer
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); f uuid; sv integer; ks bigint; tp bigint;
  bedel integer[] := array[500,1000,2000,3500,5000,7500,10000,14000,20000];
  gerek bigint[] := array[20000,50000,100000,180000,300000,450000,650000,900000,1200000];
begin
  select filo_id into f from filo_uyeler where user_id = uid and rol in ('komutan','yardimci');
  if f is null then raise exception 'yalnız komutan ve yardımcı geliştirir'; end if;
  select us_seviye, kasa into sv, ks from filolar where id = f for update;
  if sv >= 10 then raise exception 'üs en üst seviyede'; end if;
  select coalesce(sum(l.tp),0) into tp from lb_filo_hafta l where l.filo_id = f;
  if ks < bedel[sv] then raise exception 'kasada yeterli Akçe yok'; end if;
  if tp < gerek[sv] then raise exception 'filonun toplam TP''si yetmiyor'; end if;
  update filolar set us_seviye = sv + 1, kasa = kasa - bedel[sv] where id = f;
  insert into filo_bagis_kayit (filo_id, user_id, miktar, tur, seviye) values (f, uid, bedel[sv], 'gelistirme', sv + 1);
  return sv + 1;
end $$;

create or replace function public.filo_bagislar(f uuid)
returns table (callsign text, miktar integer, tur text, seviye integer, zaman timestamptz, toplam bigint, tp_toplam bigint)
language sql stable security invoker set search_path = public as $$
  select p.callsign, k.miktar, k.tur, k.seviye, k.created_at,
         sum(case when k.tur = 'bagis' then k.miktar else 0 end) over (partition by k.user_id),
         (select coalesce(sum(l.tp),0) from lb_filo_hafta l where l.filo_id = f)
  from filo_bagis_kayit k join profiles p on p.id = k.user_id
  where k.filo_id = f order by k.created_at desc limit 30 $$;

grant execute on function public.filo_bagis(integer), public.filo_gelistir() to authenticated;
grant execute on function public.filo_bagislar(uuid) to authenticated;
revoke execute on function public.filo_bagis(integer), public.filo_gelistir() from public, anon;
