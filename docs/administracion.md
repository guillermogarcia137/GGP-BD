# Administración de usuarios

El panel se abre mediante el enlace Administración con escudo en el pie, en una sesión de un miembro activo con `app_metadata.ggp_admin === true`. El icono no concede permisos: la Edge Function admin-users comprueba el token con Auth, la confirmación de correo, el metadato no editable por el usuario y el estado activo de miembros en cada petición. La clave de servicio solo se lee en el entorno de la función.

- Listado paginado de 50 cuentas; búsqueda por correo en la página actual.
- Invitaciones por email mediante la API Auth Admin. El correo necesita SMTP operativo y la URL de retorno permitida en Auth; el proveedor SMTP integrado tiene limitaciones.
- Activar y desactivar acceso a la biblioteca mediante miembros, sin eliminar datos ni modificar administradores.
- Tras aceptar una invitación, el usuario puede establecer una contraseña en la aplicación.

## Primera cuenta

Crear el usuario propietario en Auth con una contraseña nueva y confirmar su identidad. Desde el entorno administrativo de confianza, asignar el metadato de aplicación ggp_admin: true (no user_metadata) y activar su UUID en public.miembros. No hay autorregistro como administrador ni credenciales iniciales en GitHub. Cerrar y volver a iniciar sesión para actualizar el metadato del cliente.

## Verificación

Edge Function admin-users desplegada en GGP-BD con verify_jwt=true. Pendientes: prueba de integración con un administrador real, rechazo de peticiones con usuario ordinario, entrega de invitaciones, redirección y cambio de contraseña; compilación y publicación del cliente. No se toca PanelVerse.
