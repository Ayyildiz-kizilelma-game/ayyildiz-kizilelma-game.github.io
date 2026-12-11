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
