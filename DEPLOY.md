# Deploy (gratis)

## Opción recomendada: Vercel + Neon (Postgres)

### 1) Crear base de datos (Neon)
1. En https://neon.tech crea un proyecto Postgres (free).
2. Copia la connection string (DATABASE_URL).

### 2) Importar repo en Vercel
1. https://vercel.com/new → importa `Migbolivar/gestor-digital-tramites-publicos`.
2. Framework: Next.js (auto).
3. Variables de entorno:
   - `DATABASE_URL` = (de Neon)
   - `ADMIN_EMAIL` = `admin@tramites.gob`
   - `ADMIN_PASSWORD` = `admin123`
   - `AUTH_SECRET` = (valor largo aleatorio)
   - `NEXT_PUBLIC_BASE_URL` = `https://<tu-proyecto>.vercel.app`
   - `UPLOAD_DIR` = `/tmp/uploads`
4. Deploy.

### 3) Inicializar DB (una vez)
Desde tu máquina (con DATABASE_URL de Neon en .env):
```bash
npm install
npx prisma db push
npm run prisma:seed
```

### 4) Verificar
- `/` catálogo
- `/api/interop/citizen/V-12345678/documents`
- `/admin/login` (admin@tramites.gob / admin123)

## Notas
- En Vercel el filesystem es efímero: las pre-cargas en `/tmp/uploads` no son persistentes (para MVP/demo OK). Para producción usar S3/Blob.
- Docker local: `docker compose up --build` (ver README).
