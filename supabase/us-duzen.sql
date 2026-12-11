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
