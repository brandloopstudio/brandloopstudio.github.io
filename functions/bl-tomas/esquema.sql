-- Brandloop · videos hechos con ImagineArt (función bl-tomas). Aplicado en Supabase el 28 dic 2026.
-- Sin políticas a propósito: con RLS encendido y sin políticas solo entra el servidor.
create table public.video_piezas (
  id uuid primary key default gen_random_uuid(),
  cid text not null,
  titulo text not null default '',
  formato text not null default '9:16' check (formato in ('9:16','3:4','1:1','16:9')),
  estado text not null default 'abierta' check (estado in ('abierta','parrilla','archivada')),
  ficha_e text not null,                      -- idea, ADN y guion, cifrados con la llave de la marca
  post_id text,
  creado_por text not null default '',
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index on public.video_piezas (cid, creado desc);

create table public.video_tomas (              -- una fila por escena y versión
  id uuid primary key default gen_random_uuid(),
  pieza_id uuid not null references public.video_piezas on delete cascade,
  cid text not null,
  n int not null,                              -- orden de la escena
  version int not null default 1,
  tipo text not null check (tipo in ('imagen','clip')),
  que text not null default '',                -- qué se ve, en español
  prompt text not null,                        -- lo que recibe ImagineArt
  nota text not null default '',               -- cambio pedido
  desde_id uuid references public.video_tomas on delete set null,  -- imagen de la que parte
  segundos int not null default 0,
  modelo text not null,
  estado text not null default 'borrador' check (estado in ('borrador','aprobada','enviando','en_proceso','lista','fallida','dudosa')),
  creditos_est numeric(8,2) not null default 0,
  creditos_real numeric(8,2),
  proveedor_id text unique,
  ruta text, mime text, origen text,           -- copia propia en el bucket «tomas»; origen es el enlace de ImagineArt, que vence
  error text,                                  -- solo lo lee la dirección
  aprobada_por text, aprobada_en timestamptz, enviada_en timestamptz, lista_en timestamptz,
  creado timestamptz not null default now(),
  unique (pieza_id, n, version)
);
create index on public.video_tomas (cid, aprobada_en);
create index on public.video_tomas (estado) where estado in ('aprobada','enviando','en_proceso');

create table public.video_finales (            -- videos terminados que se suben, por versión
  id uuid primary key default gen_random_uuid(),
  pieza_id uuid not null references public.video_piezas on delete cascade,
  cid text not null, n int not null, ruta text not null, nombre text not null default '', bytes bigint not null default 0,
  subido boolean not null default false, por text not null default '', creado timestamptz not null default now(),
  unique (pieza_id, n)
);
create table public.video_cambios (            -- lo que la persona pide cambiar del video terminado
  id uuid primary key default gen_random_uuid(),
  pieza_id uuid not null references public.video_piezas on delete cascade,
  final_id uuid references public.video_finales on delete set null,
  cid text not null, texto text not null, segundo numeric(7,2), por text not null default '',
  creado timestamptz not null default now(), hecho_en timestamptz, hecho_por text
);
create index on public.video_cambios (pieza_id, creado);

alter table public.video_piezas  enable row level security;
alter table public.video_tomas   enable row level security;
alter table public.video_finales enable row level security;
alter table public.video_cambios enable row level security;
revoke all on public.video_piezas, public.video_tomas, public.video_finales, public.video_cambios from anon, authenticated;
grant select, insert, update, delete on public.video_piezas, public.video_tomas, public.video_finales, public.video_cambios to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tomas','tomas',false,524288000,array['video/mp4','video/quicktime','video/webm','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Aprobar una toma: revisa interruptor, pausa, tope de la marca y créditos disponibles en una sola operación.
create or replace function public.bl_tomas_aprobar(p_toma uuid, p_max numeric, p_por text, p_saldo numeric, p_desde timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare t public.video_tomas; aj jsonb; usado numeric; vuelo numeric;
begin
  perform pg_advisory_xact_lock(hashtext('bl_tomas'));
  select * into t from public.video_tomas where id = p_toma for update;
  if not found then return 'no_existe'; end if;
  if t.estado <> 'borrador' then return 'ya_pedida'; end if;
  if t.creditos_est <= 0 or t.creditos_est > p_max then return 'cambio_costo'; end if;
  select data into aj from public.docs where path = 'ajustes/video-ia';
  if coalesce((aj->>'activo')::boolean, false) is not true then return 'apagado'; end if;
  if exists (select 1 from public.docs where path = 'pauses/' || t.cid and (data->>'paused')::boolean) then return 'pausada'; end if;
  select coalesce(sum(coalesce(creditos_real, creditos_est)),0) into usado from public.video_tomas
    where cid = t.cid and aprobada_en >= p_desde and estado in ('aprobada','enviando','en_proceso','lista','dudosa');
  if usado + t.creditos_est > coalesce((aj->>'tope_marca')::numeric, 40) then return 'tope_marca'; end if;
  select coalesce(sum(creditos_est),0) into vuelo from public.video_tomas where estado in ('aprobada','enviando');
  if vuelo + t.creditos_est > p_saldo then return 'sin_creditos'; end if;
  update public.video_tomas set estado = 'aprobada', aprobada_por = p_por, aprobada_en = now(), error = null where id = p_toma;
  return 'ok';
end $$;

-- La conexión con ImagineArt vive en bl_agent_secret/imagineart. Se junta por partes para que dos llamadas no se pisen.
create or replace function public.bl_tomas_secreto(p jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.bl_agent_secret (id, data) values ('imagineart', p)
  on conflict (id) do update set data = public.bl_agent_secret.data || excluded.data;
$$;
create or replace function public.bl_tomas_candado(p_ms int) returns boolean language sql security definer set search_path = '' as $$
  with u as (update public.bl_agent_secret set data = data || jsonb_build_object('candado', (extract(epoch from clock_timestamp())*1000)::bigint + p_ms)
    where id = 'imagineart' and coalesce((data->>'candado')::bigint,0) < (extract(epoch from clock_timestamp())*1000)::bigint returning 1)
  select exists(select 1 from u);
$$;

-- El reloj: solo despierta a la función cuando hay algo en camino. Su llave se crea aquí mismo, vive en Vault y nadie la ve.
do $$ declare k text := encode(extensions.gen_random_bytes(32),'hex'); begin
  perform vault.create_secret(k, 'bl_tomas_reloj', 'Llave del reloj de bl-tomas');
  insert into public.bl_agent_secret (id, data) values ('tomas', jsonb_build_object('sha256', encode(extensions.digest(k,'sha256'),'hex')))
  on conflict (id) do update set data = excluded.data;
end $$;
create or replace function public.bl_tomas_llama(p jsonb) returns bigint language sql security definer set search_path = '' as $$
  select net.http_post(url := 'https://uejlnwahphvzdghroyzm.supabase.co/functions/v1/bl-tomas',
    headers := jsonb_build_object('content-type','application/json','x-tomas-key',(select decrypted_secret from vault.decrypted_secrets where name = 'bl_tomas_reloj')),
    body := p, timeout_milliseconds := 120000);
$$;
create or replace function public.bl_tomas_reloj() returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.video_tomas where estado in ('aprobada','enviando','en_proceso')) then perform public.bl_tomas_llama('{"mode":"reloj"}'); end if;
end $$;
revoke all on function public.bl_tomas_aprobar(uuid,numeric,text,numeric,timestamptz), public.bl_tomas_secreto(jsonb), public.bl_tomas_candado(int), public.bl_tomas_llama(jsonb), public.bl_tomas_reloj() from public, anon, authenticated;
grant execute on function public.bl_tomas_aprobar(uuid,numeric,text,numeric,timestamptz), public.bl_tomas_secreto(jsonb), public.bl_tomas_candado(int) to service_role;
select cron.schedule('brandloop-tomas', '* * * * *', 'select public.bl_tomas_reloj()');
