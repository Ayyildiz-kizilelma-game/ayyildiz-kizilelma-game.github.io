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
