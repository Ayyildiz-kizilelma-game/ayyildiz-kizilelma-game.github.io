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
