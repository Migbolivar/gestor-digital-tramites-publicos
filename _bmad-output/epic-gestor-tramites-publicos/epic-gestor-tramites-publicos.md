---
tracker_id: ""
type: epic
title: "Gestor Digital de Trámites Públicos (MVP)"
parent: ""
covers: []
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-1", "INV-2", "INV-3"]
sources:
  - "_bmad-output/mvp-spec.md"
companions: []
after: []
refined: true
risk: medium
---

# Gestor Digital de Trámites Públicos (MVP)

## Description

MVP que permite a un ciudadano consultar trámites públicos, obtener requisitos exactos según su caso mediante reglas condicionales, ver qué recaudos ya validó el Estado (mock interoperabilidad) y generar un comprobante QR/PDF; incluye backoffice para mantener requisitos versionados.

## Outcome

Un ciudadano identifica en menos de 3 minutos los requisitos exactos de su trámite y genera un comprobante verificable sin consignar documentos ya validados por otro ente.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Tiempo para obtener checklist personalizada + comprobante | Sin guía digital unificada | < 5 min en demo | < 3 min en demo | < 2 min con flujo fluido | Demo guiada end-to-end | S1,S2,S3 |
| OKR-2 | Requisitos duplicados solicitados al ciudadano cuando ya están validados | Ciudadano entrega copias repetidas | ≥1 requisito marcado como validado | Todos los recaudos validados se excluyen | Exclusión + evidencia de ente origen | Comparación checklist vs respuesta mock interop | S3 |

## Invariants

- **INV-1 — Fuente única:** El sistema shall mostrar requisitos vigentes desde la misma fuente de datos para ciudadano y admin.
- **INV-2 — Cero duplicidad:** IF un recaudo está validado por la API de interoperabilidad, THEN el sistema shall marcarlo como no requerido para consignar físicamente.
- **INV-3 — Reglas por datos:** El sistema shall calcular requisitos aplicables a partir de reglas configuradas en datos, no por lógica hardcodeada por trámite.

## Requirements

- **E01-REQ-01 — Búsqueda de trámites:** WHEN un ciudadano busca por palabra clave, institución o categoría, THE system shall mostrar trámites coincidentes con ficha resumida.
- **E01-REQ-02 — Ficha completa:** WHEN un ciudadano abre un trámite, THE system shall mostrar tiempo, costo, vigencia, canal y ubicación.
- **E01-REQ-03 — Cuestionario condicional:** WHEN un ciudadano responde 2 a 4 preguntas del trámite, THE system shall calcular solo requisitos aplicables a su caso.
- **E01-REQ-04 — Cambio de caso:** WHEN un ciudadano cambia una respuesta, THE system shall actualizar la lista de requisitos aplicable.
- **E01-REQ-05 — Consulta interoperabilidad:** WHEN un ciudadano ingresa un identificador simulado, THE system shall consultar la API mock de interoperabilidad para el caso.
- **E01-REQ-06 — Recaudo validado:** IF la API mock indica un recaudo validado, THEN THE system shall marcarlo como verificado por ente origen y excluirlo de entrega física. (OKR-2)
- **E01-REQ-07 — Checklist interactivo:** WHEN un ciudadano revisa requisitos, THE system shall permitir marcar lo que tiene listo y pre-cargar archivos validando tipo y tamaño.
- **E01-REQ-08 — Comprobante verificable:** WHEN un ciudadano confirma su checklist, THE system shall generar un comprobante QR/PDF con ruta/ID verificable. (OKR-1)
- **E01-REQ-09 — Verificación de comprobante:** WHEN un usuario abre la ruta/ID del comprobante, THE system shall mostrar el resumen de pre-validación.
- **E01-REQ-10 — Auth admin:** WHEN un funcionario accede al backoffice, THE system shall requerir autenticación válida.
- **E01-REQ-11 — Gestión de trámites:** WHEN un admin autenticado edita trámite/requisitos/reglas, THE system shall guardar cambios versionados.
- **E01-REQ-12 — Reflejo público:** WHEN un admin guarda un cambio, THE system shall reflejar la versión vigente en la consulta pública.
- **E01-REQ-13 — Seeds y reproducibilidad:** WHEN un evaluador ejecuta `docker compose up`, THE system shall levantar app+db con 5 trámites de ≥3 instituciones precargados.
- **E01-REQ-14 — Contrato interop:** THE system shall exponer/consumir `GET /api/interop/citizen/{id}/documents` con documentos validados simulados.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Catálogo buscable + ficha + base Docker/seeds | E01-REQ-01, E01-REQ-02, E01-REQ-13 | INV-1 | OKR-1 |
| **S2** | Motor condicional "Mi caso exacto" | E01-REQ-03, E01-REQ-04 | INV-1, INV-3 | OKR-1 |
| **S3** | Interop mock + checklist + pre-carga + QR/PDF verificable | E01-REQ-05, E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-14 | INV-1, INV-2, INV-3 | OKR-1, OKR-2 |
| **S4** | Backoffice admin con versionado y reflejo público | E01-REQ-10, E01-REQ-11, E01-REQ-12 | INV-1, INV-3 | OKR-1 |

## Done when

- (OKR-1, INV-1) Un ciudadano completa búsqueda→cuestionario→checklist y genera QR/PDF verificable en < 3 min de demo.
- (OKR-2, INV-2) Al ingresar un ID simulado, al menos un recaudo aparece “validado por [ente]” y no se solicita físicamente.
- (INV-3) Cambiar una respuesta modifica requisitos calculados por reglas de datos.
- (INV-1) Un cambio del admin se ve en la vista pública sin editar código.
- `docker compose up` levanta la solución con seeds (5 trámites, ≥3 instituciones).

## Boundaries

- Non-goal: integración real con entes del Estado o datos reales.
- Non-goal: login/expediente ciudadano persistente real, firma digital legal.
- Non-goal: pagos, turnos reales, notificaciones omnicanal.
- Non-goal: OCR/validación inteligente real de documentos (solo tipo/tamaño).
- Touch point: almacenamiento de archivos pre-cargados — volumen local Docker; owner: S3.

## References

- spec — _bmad-output/mvp-spec.md, secciones 1-10

## Notes

- Decision: 2026-12-08 — Estructura de un epic standalone con 4 historias verticales (hackathon MVP).
- Decision: 2026-12-08 — Seeds (5 trámites, 3 instituciones): SAIME (Identidad): "Solicitud de Cédula de Identidad", "Solicitud de Pasaporte"; Registro Civil (Registros): "Solicitud de Partida de Nacimiento", "Solicitud de Acta de Matrimonio"; SAREN (Registros): "Solicitud de Copia Certificada de Documento".
- Decision: 2026-12-08 — QR enlaza a ruta verificable `/verify/{id}` (no solo resumen).
- Decision: 2026-12-08 — Pre-carga guarda archivos en volumen Docker y valida tipo/tamaño.
- Assumption: autenticación admin por credenciales seed (no SSO estatal).
