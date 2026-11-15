-- Telegram kunlik hisobot (2026-11-14)
create table if not exists public.bot_sozlama (kalit text primary key, qiymat text not null);
alter table public.bot_sozlama enable row level security;
revoke all on public.bot_sozlama from anon, authenticated;
-- insert: ('chat_id','<telegram id>'), ('cron_key', encode(extensions.gen_random_bytes(24),'hex'))
-- public.kunlik_hisobot_yubor(p_sana date) -> net.http_post .../functions/v1/kunlik-hisobot (x-cron-key)
-- select cron.schedule('kunlik-hisobot', '0 17 * * *', $$select public.kunlik_hisobot_yubor()$$);
-- /start kuzatuvi: har daqiqa public.kunlik_hisobot_poll() -> {"amal":"poll"}; yangi /start bosgan odamga darhol hisobot
-- select cron.schedule('kunlik-hisobot-start', '* * * * *', $$select public.kunlik_hisobot_poll()$$);
-- 2026-11-15: ertalab 09:00 (04:00 UTC) kechagi kun hisoboti + Excel fayl (sendDocument)
-- kunlik_hisobot_yubor(p_sana) — p_sana bo'sh bo'lsa: Toshkent bo'yicha kecha
-- select cron.alter_job((select jobid from cron.job where jobname='kunlik-hisobot'), schedule := '0 4 * * *');
-- Excel kodi: index.html dan avtomatik: node scripts/build_xl.js index.html supabase/functions/kunlik-hisobot/excel_gen.js npm:xlsx-js-style@1.2.0
