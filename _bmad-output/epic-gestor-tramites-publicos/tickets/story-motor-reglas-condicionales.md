---
id: 2
type: story
title: "Ciudadano obtiene requisitos según su caso exacto"
parent: "epic-gestor-tramites-publicos"
covers: ["E01-REQ-03", "E01-REQ-04"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3"]
context: []
after: [1]
refined: true
hitl: false
risk: medium
---

# Ciudadano obtiene requisitos según su caso exacto

## Description

Agrega el cuestionario dinámico por trámite y calcula la lista de requisitos aplicables según respuestas, usando reglas almacenadas en datos.

## Requirements

- **E01-REQ-03 — Cuestionario condicional:** WHEN un ciudadano abre "Mi caso exacto", THE system shall presentar 2 a 4 preguntas configuradas para el trámite.
- **E01-REQ-04 — Cambio de caso:** WHEN un ciudadano selecciona o cambia una respuesta, THE system shall recalcular y mostrar solo requisitos aplicables.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Fuente única), `INV-3` (Reglas por datos)
- Must not change: la ficha del trámite; no hardcodear reglas por pantalla.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-03 | Trámite con preguntas configuradas | Se muestran 2-4 preguntas | Test UI |
| E01-REQ-04 | Responder "primera vez" vs "renovación" | Lista de requisitos cambia | Test UI/API |
| E01-REQ-04 | Caso menor de edad/apoderado | Aparecen/desaparecen requisitos según regla | Test UI/API |

Verify: En un trámite demo, cambiar una respuesta modifica visiblemente los requisitos aplicables.

## References

- parent — _bmad-output/epic-gestor-tramites-publicos/epic-gestor-tramites-publicos.md, section Requirements
- spec — _bmad-output/mvp-spec.md, secciones 3.2, 6

## Notes

- Assumption: modelo de datos Rule(question+option => requirement applies).
- Decision: evaluación de reglas en backend (fuente única) y render en frontend.
