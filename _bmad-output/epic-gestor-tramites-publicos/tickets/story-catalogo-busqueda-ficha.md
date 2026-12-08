---
id: 1
type: story
title: "Ciudadano encuentra un trámite y ve su ficha completa"
parent: "epic-gestor-tramites-publicos"
covers: ["E01-REQ-01", "E01-REQ-02", "E01-REQ-13"]
okrs: ["OKR-1"]
invariants: ["INV-1"]
context: []
after: []
refined: true
hitl: false
risk: medium
---

# Ciudadano encuentra un trámite y ve su ficha completa

## Description

Establece la base del producto (app+DB+Docker) y entrega el flujo público inicial: buscar trámites y consultar la ficha estandarizada.

## Requirements

- **E01-REQ-01 — Búsqueda de trámites:** WHEN un ciudadano ingresa texto o filtra por institución/categoría, THE system shall listar trámites coincidentes.
- **E01-REQ-02 — Ficha completa:** WHEN un ciudadano selecciona un trámite, THE system shall mostrar nombre, institución, descripción, tiempo estimado, costo, vigencia, canal y ubicación.
- **E01-REQ-13 — Seeds y reproducibilidad:** WHEN un evaluador ejecuta `docker compose up`, THE system shall levantar la solución con 5 trámites de ≥3 instituciones precargados.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Fuente única)
- Must not change: no exponer datos reales de ciudadanos; no requerir login ciudadano.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-13 | `docker compose up` | App y DB levantan; seeds cargados | Ejecución local |
| E01-REQ-01 | Buscar "cédula" / filtrar categoría | Lista muestra trámites coincidentes | Test UI/API |
| E01-REQ-02 | Abrir ficha de trámite | Se ven tiempo, costo, vigencia, canal, ubicación | Test UI |

Verify: Con Docker arriba, un usuario busca un trámite, lo abre y ve la ficha completa.

## References

- parent — _bmad-output/epic-gestor-tramites-publicos/epic-gestor-tramites-publicos.md, section Requirements
- spec — _bmad-output/mvp-spec.md, secciones 3.1, 5, 6, 8

## Notes

- Assumption: stack Next.js+TS + PostgreSQL+Prisma + Tailwind en Docker Compose.
- Decision: seeds mínimos 5 trámites / 3 instituciones (definir lista exacta en implementación).
