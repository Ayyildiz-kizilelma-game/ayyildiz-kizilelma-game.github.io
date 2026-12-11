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
