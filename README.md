# Folio · CRM para despachos de abogados

Un despacho pequeño no encuentra a la primera la documentación de un cliente ni sabe en qué punto está su asunto.
Folio reúne clientes, expedientes, documentos y plazos, y usa IA para leerlos.

## Qué he construido
- **Acceso** con correo y contraseña.
- **Clientes y expedientes**: crear, editar y buscar.
- **Documentos** (hasta 20 MB) en su cliente o expediente: subir, abrir y borrar.
- **Buscador global**, sin distinguir tildes ni mayúsculas.
- **Plazos**: a mano o desde un documento, con aviso de vencidos.
- **Lectura de PDF con IA**: resumen, fechas y datos del cliente.
- **Asistente por expediente**: responde citando los documentos.
- **Portal del cliente**: enlace privado con el estado de sus asuntos y los documentos compartidos.

## Cómo probarlo (3 minutos)
Entra con el usuario y la contraseña de prueba enviados por correo. Todos los datos son ficticios.

1. En **Buscar**, escribe `lucia` (sin tilde) y abre su ficha.
2. Entra en el expediente y pregunta: *¿Qué importes aparecen en los documentos?*
3. En un documento, pulsa **Analizar con IA**, marca una fecha y guarda.
4. Revisa la fecha en **Plazos**.
5. En la ficha del cliente, **Crear enlace** y ábrelo en una ventana privada.

La IA usa un plan gratuito: si avisa de que se ha alcanzado el límite, espera un minuto.

## Por qué estas funciones
Elegí pocas y completas, pensando en la llamada de un cliente: encontrarlo, ver sus papeles y saber qué vence.

- La IA **propone y el abogado decide**: no se guarda ninguna fecha ni dato sin marcarlo.
- **No calcula plazos procesales**: un cálculo erróneo sería peor que no tenerlo.
- Cada cita del asistente **se comprueba** contra el texto real del documento.

## Cómo está organizado
- Next.js (App Router) y TypeScript en Vercel; Supabase para base de datos, acceso y archivos.
- `src/app`: pantallas; `src/app/portal` es la zona del cliente. `src/proxy.ts`: protege las rutas.
- `src/lib`: acciones de servidor, Supabase e IA (`groq.ts`, `analyze.ts`, `assistant.ts`, `portal.ts`).
- `src/components`: formularios y listas.
- `supabase/migrations`: tablas, seguridad y almacenamiento. `supabase/tests`: pruebas de aislamiento.

## Seguridad
- Row Level Security en todas las tablas: cada usuario solo accede a lo suyo.
- Claves foráneas compuestas para que no se puedan mezclar datos de usuarios distintos.
- Bucket privado y enlaces de descarga que caducan en 60 segundos.
- La clave de la IA solo está en el servidor. La clave secreta de Supabase solo se usa en el servidor
  (portal) y en el script de datos.
- Portal: enlace aleatorio de 256 bits, del que solo se guarda la huella; caduca en 30 días y se puede anular.
  Nada se comparte por defecto. Quien tenga el enlace puede entrar: con datos reales añadiría un segundo factor.
- El texto de los documentos se trata como contenido no fiable y la IA no puede ejecutar acciones.

## IA
- **En la aplicación:** Groq (`openai/gpt-oss-120b`, plan gratuito). Al usarlo, el texto del PDF sale a un servicio externo;
  con datos reales habría que firmar un encargo de tratamiento y valorar la anonimización.
- **Para desarrollar:** Claude, para planificar, generar el código, probarlo y resolver dudas de despliegue.
  Yo configuré Supabase, Groq y Vercel, probé cada función y decidí el alcance.

## Límites conocidos
- La IA no lee PDF escaneados; en documentos largos, el análisis solo usa el principio.
- El asistente lee como máximo ocho PDF por expediente y cada pregunta es independiente.
- Una cita comprobada demuestra que la frase existe, no que la respuesta sea correcta.
- Las pruebas automáticas cubren el aislamiento en la base de datos, no las pantallas.

## Qué mejoraría con más tiempo
- OCR para documentos escaneados.
- Búsqueda dentro del contenido de los documentos (ahora solo por nombre).
- Varios abogados en un mismo despacho, con roles.
- Borrado de clientes y expedientes con papelera.
- Asistente con memoria de la conversación y avisos de plazos por correo.

## Puesta en marcha
Requiere Node 22.18 o posterior.

1. Crea un proyecto en Supabase (región UE) y desactiva el registro de usuarios nuevos.
2. En **SQL Editor**, ejecuta en orden los archivos de `supabase/migrations`.
3. Copia `.env.example` a `.env.local` y rellénalo.
4. `npm install`, `npm run seed` y `npm run dev`.

En Vercel define `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` y `GROQ_API_KEY`.
`vercel.json` hace una consulta diaria para reducir el riesgo de que Supabase pause el proyecto gratuito.
