---
id: 4
type: story
title: "Funcionario actualiza requisitos y el cambio se refleja al ciudadano"
parent: "epic-gestor-tramites-publicos"
covers: ["E01-REQ-10", "E01-REQ-11", "E01-REQ-12"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3"]
context: []
after: [1]
refined: true
hitl: false
risk: medium
---

# Funcionario actualiza requisitos y el cambio se refleja al ciudadano

## Description

Entrega el backoffice autenticado para que un funcionario gestione trámites, requisitos y reglas, con versionado visible en la consulta pública.

## Requirements

- **E01-REQ-10 — Auth admin:** WHEN un funcionario intenta acceder al backoffice, THE system shall exigir credenciales válidas.
- **E01-REQ-11 — Gestión versionada:** WHEN un admin autenticado crea/edita trámite, requisito, pregunta o regla, THE system shall persistir el cambio con versión/fecha.
- **E01-REQ-12 — Reflejo público:** WHEN existe una versión vigente, THE system shall mostrarla en la consulta ciudadana.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Fuente única), `INV-3` (Reglas por datos)
- Must not change: flujo ciudadano; no SSO/roles complejos (solo admin seed).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-10 | Acceso sin login / credenciales inválidas | Acceso denegado | Test UI/API |
| E01-REQ-11 | Admin edita requisito/regla | Cambio guardado con versión/fecha | Test UI/API |
| E01-REQ-12 | Ciudadano consulta trámite editado | Ve el requisito/regla actualizada | Test UI |

Verify: Admin inicia sesión, cambia un requisito y la vista pública refleja el cambio.

## References

- parent — _bmad-output/epic-gestor-tramites-publicos/epic-gestor-tramites-publicos.md, section Requirements
- spec — _bmad-output/mvp-spec.md, secciones 3.5, 5

## Notes

- Assumption: usuario admin seed en variables de entorno/seed.
- Decision: versionado mínimo por `ProcedureVersion`/timestamp visible.
