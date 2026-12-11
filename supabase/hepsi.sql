-- Bekleyen bütün sunucu ekleri TEK DOSYADA (V3.28–V3.45): filo-sahne, filo-renk-kupa, filo-gorunum, amblem, us-gelistirme, us-duzen, us-aksesuar, us-ortam (bu sırayla).
-- Supabase → SQL Editor → New query → tamamını yapıştır → Run. Yalnız ekler; veri silmez; tekrar çalıştırmak zararsızdır.

-- ================================================================ filo-sahne.sql
-- V3.28: Filo sahnesi (apron) için ek
-- Yalnız EKLEME yapar; var olan tablo, satır ve işlevlere dokunmaz, veri silmez.
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run. Bir kez çalıştırmak yeter; tekrar çalıştırmak zararsızdır.
--   • profiles.vitrin: pilotun filo apronunda görünen uçağı ve boyası ({"ac":"kaan","boya":"kis_kar"})
--   • profiles.son_gorulme: oyunu en son ne zaman açtığı (apronda "çevrimiçi" motor ışığı için; 5 dakikadan yeni ise yanar)
--   • filolar.dizilis: komutanın seçtiği apron dizilişi (v, cizgi, blok)
-- Bu dosya çalıştırılmazsa oyun yine çalışır: uçaklar rütbeye göre seçilir, çevrimiçi ışığı yanmaz, diziliş yalnız o cihazda kalır.

alter table public.profiles add column if not exists vitrin jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists son_gorulme timestamptz;
alter table public.filolar add column if not exists dizilis text not null default 'v';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'filolar_dizilis_kontrol') then
    alter table public.filolar add constraint filolar_dizilis_kontrol check (dizilis in ('v','cizgi','blok'));
  end if;
end $$;

-- pilot kendi apron uçağını ve boyasını yazar (yalnız kendi satırı; uzunluklar sınırlı)
create or replace function public.filo_vitrin(ac text, boya text) returns void
language sql security definer set search_path = public as $$
  update profiles
     set vitrin = jsonb_build_object('ac', left(regexp_replace(coalesce(ac,''), '[^a-z0-9_]', '', 'g'), 24),
                                     'boya', left(regexp_replace(coalesce(boya,''), '[^a-z0-9_]', '', 'g'), 32)),
         son_gorulme = now()
   where id = auth.uid() $$;

-- filo üyeleri + apron uçağı, boyası, son görülme
create or replace function public.filo_uyeleri2(f uuid)
returns table (user_id uuid, callsign text, unit text, emblem text, rank integer, rol text, katilma timestamptz, tp integer, ac text, boya text, son timestamptz)
language sql stable security invoker set search_path = public as $$
  select u.user_id, p.callsign, p.unit, p.emblem, p.rank, u.rol, u.katilma, coalesce(l.tp,0), p.vitrin->>'ac', p.vitrin->>'boya', p.son_gorulme
  from filo_uyeler u join profiles p on p.id = u.user_id
  left join lb_filo_hafta l on l.filo_id = u.filo_id and l.user_id = u.user_id and l.hafta = hafta_basi()
  where u.filo_id = f order by coalesce(l.tp,0) desc, (u.rol='komutan') desc $$;

-- komutan apron dizilişini seçer
create or replace function public.filo_dizilis(d text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if d not in ('v','cizgi','blok') then raise exception 'geçersiz diziliş'; end if;
  update filolar set dizilis = d
   where id = (select filo_id from filo_uyeler where user_id = auth.uid() and rol = 'komutan');
end $$;

grant execute on function public.filo_uyeleri2(uuid) to anon, authenticated;
grant execute on function public.filo_vitrin(text,text), public.filo_dizilis(text) to authenticated;
revoke execute on function public.filo_vitrin(text,text), public.filo_dizilis(text) from public, anon;

-- ================================================================ filo-renk-kupa.sql
-- V3.33: Filo rengi ve filo kupaları için ek
-- Yalnız EKLEME yapar; var olan tablo, satır ve işlevlere dokunmaz, veri silmez.
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run. Tekrar çalıştırmak zararsızdır.
--   • filolar.renk: komutanın ya da yardımcının seçtiği filo rengi (#rrggbb)
--   • filo_renk(r): rengi değiştirir (yalnız komutan ve yardımcı)
--   • filo_gecmis(f): filonun son 52 haftasının toplam TP'si (kupalar buradan hesaplanır: 10 bin bronz, 25 bin gümüş, 50 bin altın)
-- Bu dosya çalıştırılmazsa: renk yalnız seçenin cihazında görünür, kupalar o cihazda görülen haftalardan sayılır.

alter table public.filolar add column if not exists renk text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'filolar_renk_kontrol') then
    alter table public.filolar add constraint filolar_renk_kontrol check (renk is null or renk ~ '^#[0-9a-f]{6}$');
  end if;
end $$;

create or replace function public.filo_renk(r text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if r is not null and r !~ '^#[0-9a-f]{6}$' then raise exception 'geçersiz renk'; end if;
  update filolar set renk = r
   where id = (select filo_id from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci'));
end $$;

create or replace function public.filo_gecmis(f uuid)
returns table (hafta date, tp bigint)
language sql stable security invoker set search_path = public as $$
  select hafta, sum(tp)::bigint from lb_filo_hafta where filo_id = f group by hafta order by hafta desc limit 52 $$;

grant execute on function public.filo_gecmis(uuid) to anon, authenticated;
grant execute on function public.filo_renk(text) to authenticated;
revoke execute on function public.filo_renk(text) from public, anon;

-- ================================================================ filo-gorunum.sql
-- V3.34: Üs görünümü (hangar, ışık ve platform rengi) için ek
-- Yalnız EKLEME yapar; var olan veriye dokunmaz. Supabase → SQL Editor → New query → yapıştır → Run. Tekrar çalıştırmak zararsızdır.
--   • filolar.gorunum: {"hangar":"#rrggbb","isik":"#rrggbb" ya da "filo","platform":"#rrggbb"}
--   • filo_gorunum(g): komutan ya da yardımcı değiştirir
-- Bu dosya çalıştırılmazsa görünüm yalnız seçenin cihazında kalır.

alter table public.filolar add column if not exists gorunum jsonb not null default '{}'::jsonb;

create or replace function public.filo_gorunum(g jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v text; temiz jsonb := '{}'::jsonb;
begin
  for k, v in select key, value from jsonb_each_text(coalesce(g,'{}'::jsonb)) loop
    if k in ('hangar','isik','platform') and (v ~ '^#[0-9a-f]{6}$' or (k = 'isik' and v = 'filo')) then
      temiz := temiz || jsonb_build_object(k, v);
    end if;
  end loop;
  update filolar set gorunum = temiz
   where id = (select filo_id from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci'));
end $$;

grant execute on function public.filo_gorunum(jsonb) to authenticated;
revoke execute on function public.filo_gorunum(jsonb) from public, anon;

-- ================================================================ amblem.sql
-- V3.35: Amblem ve logo sistemi için ek
-- Önce filo-sahne.sql ve filo-gorunum.sql çalışmış olmalı (bu dosya eksik sütunları yine de ekler).
-- Yalnız EKLEME ve işlev güncellemesi yapar; tablo, satır ya da oyuncu verisi silmez.
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run. Tekrar çalıştırmak zararsızdır.
--   • content.kind: 'emblem' eklenir (yönetici panelindeki Amblemler sekmesi; dosyalar 'content' deposunda emblem/ klasörü)
--   • filo_vitrin(ac, boya, lv): pilot apron uçağının tasarımını da (simgeler, numara, renkler) yazar
--   • filo_uyeleri2(f): üyelerle birlikte bu tasarımı (lv) da döndürür
--   • filo_gorunum(g): hangar tabelası logosu ("logo": "emb-…") da saklanır
-- Bu dosya çalıştırılmazsa: amblem yayınlanamaz (panel söyler), apronda başkalarının uçağı yalnız boyasıyla görünür.

alter table public.content drop constraint if exists content_kind_check;
alter table public.content add constraint content_kind_check check (kind in ('model','sound','music','livery','config','mission','emblem'));

alter table public.profiles add column if not exists vitrin jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists son_gorulme timestamptz;
alter table public.filolar add column if not exists gorunum jsonb not null default '{}'::jsonb;

-- apron vitrini: uçak, boya ve tasarım (en fazla 4000 karakter; oyun ayrıca her alanı denetler)
drop function if exists public.filo_vitrin(text, text);
create or replace function public.filo_vitrin(ac text, boya text, lv jsonb default null) returns void
language sql security definer set search_path = public as $$
  update profiles
     set vitrin = jsonb_build_object('ac', left(regexp_replace(coalesce(ac,''), '[^a-z0-9_]', '', 'g'), 24),
                                     'boya', left(regexp_replace(coalesce(boya,''), '[^a-z0-9_]', '', 'g'), 32))
                  || case when lv is not null and jsonb_typeof(lv) = 'object' and length(lv::text) <= 4000
                          then jsonb_build_object('lv', lv) else '{}'::jsonb end,
         son_gorulme = now()
   where id = auth.uid() $$;

drop function if exists public.filo_uyeleri2(uuid);
create or replace function public.filo_uyeleri2(f uuid)
returns table (user_id uuid, callsign text, unit text, emblem text, rank integer, rol text, katilma timestamptz, tp integer, ac text, boya text, son timestamptz, lv jsonb)
language sql stable security invoker set search_path = public as $$
  select u.user_id, p.callsign, p.unit, p.emblem, p.rank, u.rol, u.katilma, coalesce(l.tp,0), p.vitrin->>'ac', p.vitrin->>'boya', p.son_gorulme, p.vitrin->'lv'
  from filo_uyeler u join profiles p on p.id = u.user_id
  left join lb_filo_hafta l on l.filo_id = u.filo_id and l.user_id = u.user_id and l.hafta = hafta_basi()
  where u.filo_id = f order by coalesce(l.tp,0) desc, (u.rol='komutan') desc $$;

create or replace function public.filo_gorunum(g jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v text; temiz jsonb := '{}'::jsonb;
begin
  for k, v in select key, value from jsonb_each_text(coalesce(g,'{}'::jsonb)) loop
    if (k in ('hangar','isik','platform') and (v ~ '^#[0-9a-f]{6}$' or (k = 'isik' and v = 'filo')))
       or (k = 'logo' and v ~ '^emb-[a-z0-9-]{1,20}$') then
      temiz := temiz || jsonb_build_object(k, v);
    end if;
  end loop;
  update filolar set gorunum = temiz
   where id = (select filo_id from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci'));
end $$;

grant execute on function public.filo_uyeleri2(uuid) to anon, authenticated;
grant execute on function public.filo_vitrin(text,text,jsonb), public.filo_gorunum(jsonb) to authenticated;
revoke execute on function public.filo_vitrin(text,text,jsonb), public.filo_gorunum(jsonb) from public, anon;

-- ================================================================ us-gelistirme.sql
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

-- ================================================================ us-duzen.sql
-- V3.42: Üs düzenleme (apron nesneleri)
-- Yalnız EKLEME yapar: bir sütun ve bir işlev. Tekrar çalıştırmak zararsızdır.
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run (ya da supabase/hepsi.sql).
--   • filolar.duzen: apronda yerleştirilmiş nesneler [{t:'bank', x:-40, z:25, r:90}, …], en çok 60 nesne
--   • filo_duzen(d): komutan ya da yardımcı kaydeder. Bilinmeyen tür, harita dışı yer ve 60'tan fazla nesne atılır.
-- Nesne türleri oyundaki listeyle (src/js/ag/us-duzen.js → UD_TUR) aynıdır. V3.43'te mağazadan alınan aksesuarlar da buraya eklenecek.
-- Çalıştırılmazsa yerleşim yalnız düzenleyenin cihazında kalır.

alter table public.filolar add column if not exists duzen jsonb not null default '[]'::jsonb;

create or replace function public.filo_duzen(d jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare f uuid; e jsonb; temiz jsonb := '[]'::jsonb; n integer := 0;
  turler text[] := array['arac','romork','bayrak','bank','cicek','radar','cadir','pano','tabela','koni','merdiven','itfaiye'];
begin
  select filo_id into f from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci');
  if f is null then raise exception 'yalnız komutan ve yardımcı düzenler'; end if;
  if jsonb_typeof(d) <> 'array' then raise exception 'liste bekleniyor'; end if;
  for e in select value from jsonb_array_elements(d) loop
    exit when n >= 60;
    if jsonb_typeof(e) = 'object' and (e->>'t') = any(turler)
       and (e->>'x') ~ '^-?\d{1,3}(\.\d+)?$' and (e->>'z') ~ '^-?\d{1,3}(\.\d+)?$'
       and abs((e->>'x')::numeric) <= 340 and (e->>'z')::numeric between -460 and 140 then
      temiz := temiz || jsonb_build_array(jsonb_build_object('t', e->>'t', 'x', round((e->>'x')::numeric,1), 'z', round((e->>'z')::numeric,1),
                 'r', (((round(case when (e->>'r') ~ '^-?\d{1,4}(\.\d+)?$' then (e->>'r')::numeric else 0 end / 45) * 45)::integer % 360) + 360) % 360));
      n := n + 1;
    end if;
  end loop;
  update filolar set duzen = temiz where id = f;
  return n;
end $$;
grant execute on function public.filo_duzen(jsonb) to authenticated;
revoke execute on function public.filo_duzen(jsonb) from public, anon;

-- ================================================================ us-aksesuar.sql
-- V3.43: Aksesuar mağazası
-- Yalnız EKLEME ve işlev güncellemesi; veri silmez; tekrar çalıştırmak zararsızdır.
-- Önce filo-sahne.sql, amblem.sql ve us-duzen.sql çalışmış olmalı (supabase/hepsi.sql hepsini sırayla içerir).
--   • filolar.aksesuar: filonun sahip olduğu üs aksesuarları ['cayocagi','sadirvan',…]
--   • filo_aksesuar(k): bir üye mağazadan aldığı üs aksesuarını filosuna bağışlar
--   • filo_duzen(d): yerleşimde temel 12 tür + filonun sahip olduğu aksesuarlar
--   • filo_vitrin(ac, boya, lv, aks) ve filo_uyeleri2(f): pilotun kişisel aksesuarı (kaide, hale, çerçeve) apronda herkese görünür
-- Akçe harcaması şimdilik cihazda doğrulanır (bütün Akçe harcamalarının sunucuda doğrulanması Mağaza M5'in işi).

alter table public.filolar add column if not exists aksesuar jsonb not null default '[]'::jsonb;

create or replace function public.filo_aksesuar(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f uuid; L jsonb;
begin
  if k is null or k not in ('cayocagi','sadirvan','otobus','saat','fener','devbayrak') then raise exception 'bilinmeyen aksesuar'; end if;
  select filo_id into f from filo_uyeler where user_id = auth.uid(); if f is null then raise exception 'filoda değilsin'; end if;
  select aksesuar into L from filolar where id = f for update;
  if not (coalesce(L,'[]'::jsonb) ? k) then L := coalesce(L,'[]'::jsonb) || to_jsonb(k); update filolar set aksesuar = L where id = f; end if;
  return L;
end $$;

create or replace function public.filo_duzen(d jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare f uuid; e jsonb; temiz jsonb := '[]'::jsonb; n integer := 0; aks jsonb;
  turler text[] := array['arac','romork','bayrak','bank','cicek','radar','cadir','pano','tabela','koni','merdiven','itfaiye'];
begin
  select filo_id into f from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci');
  if f is null then raise exception 'yalnız komutan ve yardımcı düzenler'; end if;
  if jsonb_typeof(d) <> 'array' then raise exception 'liste bekleniyor'; end if;
  select coalesce(aksesuar,'[]'::jsonb) into aks from filolar where id = f;
  for e in select value from jsonb_array_elements(d) loop
    exit when n >= 60;
    if jsonb_typeof(e) = 'object' and ((e->>'t') = any(turler) or aks ? (e->>'t'))
       and (e->>'x') ~ '^-?\d{1,3}(\.\d+)?$' and (e->>'z') ~ '^-?\d{1,3}(\.\d+)?$'
       and abs((e->>'x')::numeric) <= 340 and (e->>'z')::numeric between -460 and 140 then
      temiz := temiz || jsonb_build_array(jsonb_build_object('t', e->>'t', 'x', round((e->>'x')::numeric,1), 'z', round((e->>'z')::numeric,1),
                 'r', (((round(case when (e->>'r') ~ '^-?\d{1,4}(\.\d+)?$' then (e->>'r')::numeric else 0 end / 45) * 45)::integer % 360) + 360) % 360));
      n := n + 1;
    end if;
  end loop;
  update filolar set duzen = temiz where id = f;
  return n;
end $$;

drop function if exists public.filo_vitrin(text, text, jsonb);
create or replace function public.filo_vitrin(ac text, boya text, lv jsonb default null, aks jsonb default null) returns void
language sql security definer set search_path = public as $$
  update profiles
     set vitrin = jsonb_build_object('ac', left(regexp_replace(coalesce(ac,''), '[^a-z0-9_]', '', 'g'), 24),
                                     'boya', left(regexp_replace(coalesce(boya,''), '[^a-z0-9_]', '', 'g'), 32))
                  || case when lv is not null and jsonb_typeof(lv) = 'object' and length(lv::text) <= 4000 then jsonb_build_object('lv', lv) else '{}'::jsonb end
                  || case when aks is not null and jsonb_typeof(aks) = 'object' and length(aks::text) <= 200 then jsonb_build_object('aks', aks) else '{}'::jsonb end,
         son_gorulme = now()
   where id = auth.uid() $$;

drop function if exists public.filo_uyeleri2(uuid);
create or replace function public.filo_uyeleri2(f uuid)
returns table (user_id uuid, callsign text, unit text, emblem text, rank integer, rol text, katilma timestamptz, tp integer, ac text, boya text, son timestamptz, lv jsonb, aks jsonb)
language sql stable security invoker set search_path = public as $$
  select u.user_id, p.callsign, p.unit, p.emblem, p.rank, u.rol, u.katilma, coalesce(l.tp,0), p.vitrin->>'ac', p.vitrin->>'boya', p.son_gorulme, p.vitrin->'lv', p.vitrin->'aks'
  from filo_uyeler u join profiles p on p.id = u.user_id
  left join lb_filo_hafta l on l.filo_id = u.filo_id and l.user_id = u.user_id and l.hafta = hafta_basi()
  where u.filo_id = f order by coalesce(l.tp,0) desc, (u.rol='komutan') desc $$;

grant execute on function public.filo_uyeleri2(uuid) to anon, authenticated;
grant execute on function public.filo_vitrin(text,text,jsonb,jsonb), public.filo_aksesuar(text), public.filo_duzen(jsonb) to authenticated;
revoke execute on function public.filo_vitrin(text,text,jsonb,jsonb), public.filo_aksesuar(text), public.filo_duzen(jsonb) from public, anon;

-- ================================================================ us-ortam.sql
-- V3.45: Ortam mağazası (filo apronunun yerine başka ortam)
-- Yalnız EKLEME yapar: iki sütun, iki işlev. Tekrar çalıştırmak zararsızdır. (supabase/hepsi.sql hepsini sırayla içerir)
--   • filolar.ortamlar: filonun sahip olduğu ortamlar ['hangar','iha','deniz','anadolu']; filolar.ortam: seçili olan ('apron' = varsayılan)
--   • filo_ortam_al(k): bir üye mağazadan aldığı ortamı filosuna bağışlar
--   • filo_ortam(k): komutan ya da yardımcı ortamı seçer (filonun sahip olduğu biri ya da 'apron')
-- Akçe harcaması şimdilik cihazda doğrulanır (Mağaza M5'te sunucuya taşınacak).

alter table public.filolar add column if not exists ortamlar jsonb not null default '[]'::jsonb;
alter table public.filolar add column if not exists ortam text not null default 'apron';

create or replace function public.filo_ortam_al(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f uuid; L jsonb;
begin
  if k is null or k not in ('hangar','iha','deniz','anadolu') then raise exception 'bilinmeyen ortam'; end if;
  select filo_id into f from filo_uyeler where user_id = auth.uid(); if f is null then raise exception 'filoda değilsin'; end if;
  select ortamlar into L from filolar where id = f for update;
  if not (coalesce(L,'[]'::jsonb) ? k) then L := coalesce(L,'[]'::jsonb) || to_jsonb(k); update filolar set ortamlar = L where id = f; end if;
  return L;
end $$;

create or replace function public.filo_ortam(k text) returns text
language plpgsql security definer set search_path = public as $$
declare f uuid; L jsonb;
begin
  select filo_id into f from filo_uyeler where user_id = auth.uid() and rol in ('komutan','yardimci');
  if f is null then raise exception 'yalnız komutan ve yardımcı seçer'; end if;
  select ortamlar into L from filolar where id = f;
  if k is null or (k <> 'apron' and not (coalesce(L,'[]'::jsonb) ? k)) then raise exception 'filonun bu ortamı yok'; end if;
  update filolar set ortam = k where id = f;
  return k;
end $$;
grant execute on function public.filo_ortam_al(text), public.filo_ortam(text) to authenticated;
revoke execute on function public.filo_ortam_al(text), public.filo_ortam(text) from public, anon;
