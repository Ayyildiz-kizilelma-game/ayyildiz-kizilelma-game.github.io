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
