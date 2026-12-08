# P5IA — Gestor Digital de Trámites Públicos

Fuente única y dinámica de requisitos para trámites públicos: consulta un trámite, responde un breve cuestionario condicional y obtén una lista de verificación descargable y verificable, con simulación de interoperabilidad entre entes para identificar qué documentos ya posee el Estado y cuáles debe aportar el usuario.

> Proyecto desarrollado para el reto **"Gestor Digital de Trámites Públicos"** (Hackatón 2026).

## Demo en vivo
- **App:** https://gestor-digital-tramites-publicos-vt.vercel.app/
- **Admin:** https://gestor-digital-tramites-publicos-vt.vercel.app/admin/login (`admin@tramites.gob` / `admin123`)
- **Mock interoperabilidad:** https://gestor-digital-tramites-publicos-vt.vercel.app/api/interop/citizen/V-12345678/documents

## Stack (gratuito hasta el deploy)
- **Next.js** (App Router, TypeScript) — frontend + API
- **PostgreSQL** (Docker) + **Prisma** ORM
- **Auth.js** (Credentials) para backoffice admin
- **Zod** (validación) + **Tailwind CSS** (UI)
- **pdf-lib** (PDF) + **qrcode** (QR)
- **Docker / Docker Compose** (ejecución local)

## Módulos del MVP
1. Buscador inteligente y catálogo unificado (5 trámites, ≥3 instituciones)
2. Motor de reglas condicionales “Mi Caso Exacto” (2–4 preguntas dinámicas)
3. Interoperabilidad / cero duplicidad (API mock simulada)
4. Checklist interactivo + comprobante de pre-validación (QR/PDF)
5. Panel de administración institucional (backoffice con versionado)

## Documentación
- [Spec MVP](./_bmad-output/mvp-spec.md) — alcance, criterios de aceptación, modelo de datos, contrato mock de interoperabilidad.

## Despliegue local
```bash
# 1) Variables
cp .env.example .env

# 2) Levantar DB + app (aplica schema automáticamente)
docker compose up --build

# 3) Cargar seeds (primera vez, en otra terminal)
docker compose exec web npx prisma db push
# seed (requiere tsx en entorno dev): recomendado local:
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```
App: http://localhost:3000  
Admin: http://localhost:3000/admin/login (admin@tramites.gob / admin123)  
Mock interop: http://localhost:3000/api/interop/citizen/V-12345678/documents

## Estado del proyecto
- [x] Validación de idea (Business Analyst)
- [x] Spec MVP (Product Manager)
- [x] Backlog épicas/historias (Product Owner) — ver `_bmad-output/epic-gestor-tramites-publicos/`
- [x] Diseño UX — ver `_bmad-output/epic-gestor-tramites-publicos/ux-epic-gestor-tramites-publicos/ux-flow.md`
- [x] Arquitectura técnica — ver `_bmad-output/epic-gestor-tramites-publicos/arch-epic-gestor-tramites-publicos/architecture.md`
- [x] Implementación MVP (S1-S4) — Next.js + Prisma + Docker
- [x] Validación build (`npm run build` OK)
- [x] Demo desplegada en Vercel: https://gestor-digital-tramites-publicos-vt.vercel.app/
- [x] Mejora UI (frontend design) aplicada
