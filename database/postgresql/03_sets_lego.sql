-- El número identifica el set incluso si el nombre varía entre ediciones o idiomas.
alter table public.obras
  drop constraint obras_tipo_check,
  add constraint obras_tipo_check check (tipo in ('libro','comic','manga','anime','serie','pelicula','videojuego','musica','carta','lego')),
  add column numero_set text check (numero_set is null or (tipo = 'lego' and numero_set ~ '^[0-9]{1,10}(-[0-9]{1,3})?$'));

alter table public.biblioteca
  drop constraint biblioteca_tipo_manual_check,
  add constraint biblioteca_tipo_manual_check check (tipo_manual in ('libro','comic','manga','anime','serie','pelicula','videojuego','musica','carta','lego')),
  add column numero_set_manual text check (numero_set_manual is null or (tipo_manual is not distinct from 'lego' and numero_set_manual ~ '^[0-9]{1,10}(-[0-9]{1,3})?$'));
