# Appiar

Planificador de viajes hecho con React y Vite. El viaje se guarda localmente y puede sincronizarse entre dispositivos con un código privado y Supabase.

## Activar sincronización

1. Creá un proyecto en [Supabase](https://supabase.com/).
2. En Supabase, abrí **SQL Editor**, pegá el contenido de `supabase/schema.sql` y ejecutalo.
3. En **Project Settings → API**, copiá la URL del proyecto y la clave pública `anon`/`publishable`.
4. Copiá `.env.example` como `.env.local` en la carpeta raíz del proyecto y reemplazá los valores de ejemplo:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica
```

5. Reiniciá el servidor de desarrollo. En la app, elegí **Guardar / abrir** y luego **Guardar este viaje y crear código**.
6. Copiá el código privado y, en el otro dispositivo, abrí Appiar y usá **Cargar viaje existente**.

El código permite leer y modificar el viaje: compartilo solo con personas de confianza. La base guarda un hash del código y bloquea el acceso directo a la tabla. **No uses la clave `service_role` en el navegador**; Appiar solo necesita la clave pública.

Los cambios se sincronizan automáticamente mientras haya conexión. Si el mismo viaje se modifica en dos dispositivos a la vez, se conservará el último guardado.

## Abrir en otro dispositivo

`http://localhost:5173` solo funciona en la computadora donde corre Vite. Para abrir Appiar desde un celular fuera de esa computadora, también hay que publicar la web, por ejemplo en Vercel o Netlify, y usar esa URL pública en ambos dispositivos. El código de Supabase identifica el viaje; la URL publicada permite abrir la app.

## Publicar con Vercel

1. Subí el proyecto a un repositorio privado de GitHub desde VS Code (**Source Control → Publish to GitHub**).
2. En [Vercel](https://vercel.com/), elegí **Add New → Project** e importá ese repositorio.
3. Confirmá estos valores de compilación: framework **Vite**, comando `npm run build`, carpeta de salida `dist`.
4. Antes de desplegar, agregá `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Project Settings → Environment Variables**. Usá la URL y la clave pública de Supabase, nunca la clave `service_role`.
5. Desplegá y abrí la URL que te da Vercel. En Appiar, creá el código del viaje; en otro celular, abrí esa misma URL y cargalo desde **Guardar / abrir**.

Cada cambio en GitHub puede activar un nuevo despliegue. El código del viaje no cambia por actualizar la web.

## Desarrollo local

```powershell
npm.cmd install
npm.cmd run dev
```

Para revisar el código y compilar:

```powershell
npm.cmd run lint
npm.cmd run build
```
