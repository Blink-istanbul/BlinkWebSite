-- People sign in with a user name. It belongs to one person, is written in small letters and never
-- contains an "@", so it can't be mistaken for the email address, which works as well.
alter table profiles add column username text;

-- A free name from the first source that has letters in it: "Ayşe Yılmaz" gives ayse.yilmaz, the next one ayse.yilmaz2.
create function app.free_username(variadic sources text[]) returns text language plpgsql volatile security definer set search_path = public as $$
declare source text; base text := ''; pick text; n int := 1;
begin
  foreach source in array sources loop
    -- Letters lose their marks (ş, é), everything that is neither letter nor digit becomes a dot.
    base := regexp_replace(normalize(translate(split_part(coalesce(source, ''), '@', 1), 'ıøØłŁđĐ', 'ioOlLdD'), NFKD), '[\u0300-\u036f]', '', 'g');
    base := btrim(left(btrim(regexp_replace(lower(base), '[^a-z0-9]+', '.', 'g'), '.'), 30), '.');
    exit when length(base) > 2;
  end loop;
  if length(base) < 3 then base := 'user'; end if;
  pick := base;
  while exists (select 1 from profiles where username = pick) loop n := n + 1; pick := base || n; end loop;
  return pick;
end $$;
-- It tells which names are taken, so only the server may ask.
revoke execute on function app.free_username(text[]) from public;

do $$ declare p record; begin
  for p in select id, full_name, email from profiles order by created_at, email loop
    update profiles set username = app.free_username(p.full_name, p.email) where id = p.id;
  end loop;
end $$;

-- The same rule as src/lib/username.ts.
alter table profiles alter column username set not null,
  add constraint profiles_username_key unique (username),
  add constraint profiles_username_check check (username ~ '^[a-z0-9][a-z0-9._-]{1,38}[a-z0-9]$');

-- Nobody is left without one, whoever adds them: the studio's panel, a script or the database console.
create function app.give_username() returns trigger language plpgsql security definer set search_path = public as $$
begin new.username := app.free_username(new.full_name, new.email); return new; end $$;
create trigger profiles_username before insert on profiles for each row when (new.username is null) execute function app.give_username();
