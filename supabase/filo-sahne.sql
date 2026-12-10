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
