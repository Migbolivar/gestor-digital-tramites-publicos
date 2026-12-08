# Spec MVP — Gestor Digital de Trámites Públicos

> Fuente: enunciado del reto (DOCX) + validación de Mary + stack gratis hasta deploy.
> Estado: borrador de decisión (PRD-lite / spec de MVP).

## 1) Problema y objetivo
- **Problema:** ciudadanos pierden tiempo/dinero por rechazos de trámites debido a requisitos dispersos/ambiguos y solicitud repetida de documentos que el Estado ya tiene.
- **Objetivo (MVP):** que un ciudadano identifique **sus** requisitos exactos para un trámite y llegue a taquilla con un comprobante verificable, sin cargar documentos ya validados por otro ente.
- **Señal de éxito (demo):** en < 3 minutos, un usuario completa búsqueda → cuestionario → checklist y genera QR/PDF; el sistema marca al menos 1 documento como “ya validado” vía API mock.

## 2) Usuarios
- **Ciudadano** (principal): consulta trámite, responde preguntas, obtiene checklist/comprobante.
- **Funcionario autorizado** (admin): crea/actualiza/versiona requisitos.

## 3) Alcance (IN)
1. **Buscador y catálogo unificado** (5 trámites, ≥3 instituciones, seeds).
   - Búsqueda por palabra clave/institución/categoría (salud, identidad, registros, vivienda).
   - Ficha: tiempo estimado, costo/aranceles, vigencia, canal (presencial/en línea), ubicación.
2. **Motor de reglas condicionales “Mi caso exacto”** (2–4 preguntas por trámite).
   - Reglas por datos (condición → requisito aplica/no aplica). Sin hardcode por pantalla.
3. **Interoperabilidad / cero duplicidad (mock o API)**.
   - Input: identificador ciudadano (simulado).
   - Consulta a API REST mock: devuelve recaudos ya validados por ente origen.
   - UI: marca “verificado por X — no consignar copia física” y lo excluye de “por entregar”.
4. **Checklist interactivo + comprobante pre-validación**.
   - Marcar “lo tengo”, pre-cargar archivos (validar tipo/tamaño).
   - Generar **QR o PDF** con resumen/ruta de atención (ID verificable).
5. **Backoffice admin autenticado**.
   - CRUD de trámites/requisitos/reglas/preguntas; versionado/actualización visible al ciudadano.
6. **Entregables técnicos**: repo Git limpio, README despliegue local, Docker/Docker Compose, DER, diagrama de flujo API interoperabilidad, pitch 5+2 min.

## 4) Fuera de alcance (OUT)
- Integración real con entes del Estado / datos reales de ciudadanos.
- Login de ciudadano, expediente personal persistente real, firma digital legal.
- Pagos en línea, turnos reales, notificaciones omnicanal.
- OCR/validación “inteligente” real de documentos (solo formato/peso).

## 5) Criterios de aceptación (mínimos)
- **CA1 Catálogo:** búsqueda devuelve trámite correcto; ficha muestra todos los campos obligatorios.
- **CA2 Condicional:** cambiar una respuesta (ej. primera vez vs renovación / mayor vs menor) cambia la lista de requisitos.
- **CA3 Interop:** al ingresar ID simulado, ≥1 requisito aparece como “ya validado por [ente]” y no se pide físicamente.
- **CA4 Comprobante:** el usuario genera QR/PDF con trámite, caso, requisitos pendientes y código/ID.
- **CA5 Backoffice:** funcionario autenticado edita un requisito y el cambio se ve en la consulta pública (con versión/fecha).
- **CA6 Reproducible:** `docker compose up` levanta todo; seeds cargan 5 trámites de ≥3 instituciones.

## 6) Modelo de datos (DER mínimo)
Entidades sugeridas: `Institution`, `Procedure`, `ProcedureVersion`, `Requirement`, `Question`, `Option`, `Rule` (condition: question+option → applies_to requirement), `CitizenCase` (simulado), `ValidatedDocument` (mock interop), `Submission/Checklist`, `AdminUser`.
Relación clave: Procedure→Questions/Requirements; Rule decide aplicabilidad.

## 7) Contrato mock interoperabilidad (API)
- `GET /api/interop/citizen/{id}/documents` → `[{document_type, status:"VALIDATED", issuer, issued_at, expires_at}]`
- Uso: el motor cruza `document_type` con requisitos del trámite y marca “cero duplicidad”.
- Diagrama de flujo: UI → backend → mock interop → merge con reglas → checklist.

## 8) Stack (gratis hasta el deploy)
- Next.js (TS, App Router) + PostgreSQL (Docker) + Prisma + Auth.js (Credentials) + Zod + `pdf-lib` + `qrcode` + Tailwind.
- Local: Docker Compose.
- Deploy free opcional: Vercel + Neon/Supabase (free tier) o Render free.

## 9) Guion demo (5 min)
1) Buscar trámite → ver ficha.
2) Responder 2–4 preguntas → lista cambia.
3) Ingresar ID simulado → un recaudo aparece “validado por otro ente”.
4) Marcar checklist, pre-cargar archivo, generar QR/PDF.
5) Entrar al backoffice, cambiar un requisito → se refleja en la vista ciudadana.

## 10) Decisiones abiertas
- [Decidir] ¿5 trámites de qué 3 instituciones? (propuesta: Registro Civil, Servicio de Identidad, Alcaldía/Servicio de Salud).
- [Decidir] ¿QR enlaza a `/verify/{id}` o solo codifica el resumen? (recomendado: ruta verificable).
- [Decidir] ¿Pre-carga guarda archivo en disco/volumen Docker o solo valida metadata? (recomendado: guardar en volumen + validar tipo/tamaño).
