-- made-up counts for his panel: nobody real
delete from analytics_events; delete from analytics_pageviews; delete from analytics_sessions;
select setseed(0.42);
-- first opens: 90 days and the 30 before
insert into analytics_events(name, props, ts) select 'first_open', jsonb_build_object('platform', (array['ios','android','web','desktop'])[1 + (i % 10 >= 4)::int + (i % 10 >= 7)::int + (i % 10 = 9)::int]), now() - (i % 118 + 0.5) * interval '1 day' from generate_series(1, 940) i;
-- returns after a week that say so: 29 in the last week, 1 more in the month (30), 110 more in the 90 days
insert into analytics_events(name, props, ts) select 'came_back', jsonb_build_object('day', 7, 'reminders', i % 3 <> 0, 'platform', (array['ios','android'])[1 + i % 2]), now() - (i % 6 + 0.3) * interval '1 day' from generate_series(1, 29) i;
insert into analytics_events(name, props, ts) values ('came_back', '{"day":7,"reminders":true,"platform":"web"}', now() - interval '12 days');
insert into analytics_events(name, props, ts) select 'came_back', jsonb_build_object('day', 7, 'reminders', i % 5 < 3, 'platform', (array['ios','android','web'])[1 + i % 3]), now() - (i % 55 + 32) * interval '1 day' from generate_series(1, 110) i;
-- returns from before 1.9, which say nothing of reminders, and the day's and the month's
insert into analytics_events(name, props, ts) select 'came_back', jsonb_build_object('day', 7, 'platform', 'android'), now() - (i % 80 + 1) * interval '1 day' from generate_series(1, 60) i;
insert into analytics_events(name, props, ts) select 'came_back', jsonb_build_object('day', 1, 'reminders', i % 2 = 0, 'platform', 'ios'), now() - (i % 80 + 1) * interval '1 day' from generate_series(1, 210) i;
insert into analytics_events(name, props, ts) select 'came_back', jsonb_build_object('day', 30, 'reminders', true, 'platform', 'web'), now() - (i % 80 + 1) * interval '1 day' from generate_series(1, 22) i;
-- reminders turned on when asked, in Settings, and off
insert into analytics_events(name, props, ts) select 'reminders_set', jsonb_build_object('to', 'on', 'where', (array['questions','card'])[1 + (i % 4 = 0)::int], 'platform', 'ios'), now() - (i % 88 + 0.5) * interval '1 day' from generate_series(1, 130) i;
insert into analytics_events(name, props, ts) select 'reminders_set', jsonb_build_object('to', 'on', 'where', 'settings', 'platform', 'ios'), now() - (i % 88 + 0.5) * interval '1 day' from generate_series(1, 77) i;
insert into analytics_events(name, props, ts) select 'reminders_set', jsonb_build_object('to', 'off', 'where', 'card', 'platform', 'ios'), now() - (i % 88 + 0.5) * interval '1 day' from generate_series(1, 11) i;
-- the app put away
insert into analytics_events(name, props, ts) select 'screen_closed', jsonb_build_object('screen', (array['today','bible-chapter','prayers-today','saint'])[1 + i % 4], 'open', (array['under-10s','10s-1m','1m-5m','over-5m'])[1 + i % 3], 'platform', 'ios'), now() - (i % 88 + 0.5) * interval '1 day' from generate_series(1, 900) i;
-- visits
insert into analytics_sessions(session_id, first_seen, last_seen, user_agent, pageviews) select 'made-up-' || i, now() - (i % 88 + 1) * interval '1 day', now() - (i % 88 + 0.5) * interval '1 day', case when i % 3 = 0 then 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' else 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' end, 4 from generate_series(1, 600) i;
insert into analytics_pageviews(session_id, path, ts) select 'made-up-' || i, (array['/prayers/today','/bible/john/1','/saints/xenia-of-rome','/calendar','/discover'])[1 + (i + n) % 5], now() - (i % 88 + 1) * interval '1 day' + n * interval '50 seconds' from generate_series(1, 600) i, generate_series(0, 3) n order by 3;
select name, count(*) from analytics_events group by 1 order by 1;
