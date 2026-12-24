# Folio · CRM para despachos de abogados

Clientes, expedientes y documentos en un solo sitio.

## Qué hace
- Acceso con correo y contraseña.
- Clientes: crear, editar y buscar.
- Expedientes vinculados a cada cliente, con estado y área.
- Documentos (hasta 20 MB) guardados en su cliente o expediente; abrir y borrar.
- Buscador global, sin distinguir tildes ni mayúsculas.
- Lectura de PDF con IA: resumen, fechas y datos del cliente. No se guarda nada en plazos ni en la ficha sin que el abogado lo marque.
- Plazos: a mano o desde un documento, en cada expediente y cliente, con aviso de vencidos.

## IA en la aplicación
Groq (modelo gpt-oss-120b, plan gratuito). El texto del PDF se extrae en el servidor.
Limitaciones: no lee PDF escaneados y en documentos largos solo analiza la primera parte.

## Organización
- `src/app`: pantallas (Next.js App Router). `src/proxy.ts` protege las rutas.
- `src/lib`: cliente de Supabase, acciones de servidor y utilidades.
- `src/components`: formularios, listas y documentos.
- `supabase/migrations`: tablas, seguridad por filas y almacenamiento.
- `supabase/tests`: comprueba que un usuario no accede a datos de otro.

## Seguridad
- Row Level Security en todas las tablas: cada usuario solo ve lo suyo.
- Bucket privado; los documentos se abren con enlaces que caducan en 60 segundos.
- La clave secreta solo se usa en el equipo local para cargar datos de prueba.

## Puesta en marcha
Requiere Node 22.18 o posterior.

1. Crea un proyecto en [Supabase](https://supabase.com), en una región de la UE.
2. En **SQL Editor**, ejecuta en orden los archivos de `supabase/migrations`.
3. En **Authentication**, desactiva el registro de usuarios nuevos.
4. Copia `.env.example` a `.env.local` y rellénalo.
5. `npm install`, `npm run seed` y `npm run dev`.

## Publicar en Vercel
Importa el repositorio y define `NEXT_PUBLIC_SUPABASE_URL` y
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Para la IA, `GROQ_API_KEY`.

## Uso de IA
Claude: planificación, primera versión del código y pruebas de la base de datos.
_(Actualizar al final con lo que se haya hecho.)_

## Pendiente
- Tareas, cálculo de plazos procesales y asistente por expediente.
- Varios usuarios compartiendo un mismo despacho, con roles.
