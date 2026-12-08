---
id: 3
type: story
title: "Ciudadano evita duplicidad y genera comprobante verificable"
parent: "epic-gestor-tramites-publicos"
covers: ["E01-REQ-05", "E01-REQ-06", "E01-REQ-07", "E01-REQ-08", "E01-REQ-09", "E01-REQ-14"]
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-1", "INV-2", "INV-3"]
context: []
after: [2]
refined: true
hitl: false
risk: high
---

# Ciudadano evita duplicidad y genera comprobante verificable

## Description

Integra la simulación de interoperabilidad para marcar recaudos ya validados y entrega el checklist interactivo con pre-carga y comprobante QR/PDF verificable.

## Requirements

- **E01-REQ-05 — Consulta interoperabilidad:** WHEN un ciudadano ingresa un ID simulado, THE system shall consultar `GET /api/interop/citizen/{id}/documents`.
- **E01-REQ-06 — Recaudo validado (OKR-2):** IF la API mock retorna un recaudo validado, THEN THE system shall mostrar "Verificado por [ente] — no consignar copia física" y excluirlo de entrega física.
- **E01-REQ-14 — Contrato interop:** THE system shall devolver/consumir documentos con `document_type`, `status`, `issuer`, `issued_at`, `expires_at`.
- **E01-REQ-07 — Checklist interactivo:** WHEN un ciudadano gestiona su checklist, THE system shall permitir marcar requisitos listos y pre-cargar archivos validando tipo y tamaño.
- **E01-REQ-08 — Comprobante verificable (OKR-1):** WHEN un ciudadano confirma, THE system shall generar QR/PDF con resumen, requisitos pendientes y ID/ruta verificable.
- **E01-REQ-09 — Verificación de comprobante:** WHEN se abre la ruta/ID del comprobante, THE system shall mostrar el resumen de pre-validación.

## Invariants & Boundaries

- Binding invariants: `INV-1`, `INV-2`, `INV-3`
- Must not change: cálculo de requisitos por reglas (S2); no integrar entes reales.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-05/14 | Ingresar ID simulado | Se consulta mock y retorna documentos validados | Test API/UI |
| E01-REQ-06 | Recaudo presente en mock | UI marca verificado por ente y no lo pide físicamente | Test UI |
| E01-REQ-07 | Subir archivo inválido (tipo/tamaño) | Sistema rechaza; válido acepta | Test UI/API |
| E01-REQ-08 | Confirmar checklist | Se genera PDF/QR con ID verificable | Test UI |
| E01-REQ-09 | Abrir `/verify/{id}` | Muestra resumen de pre-validación | Test UI/API |

Verify: Con ID simulado, un recaudo queda “validado por otro ente”, se sube un archivo válido y se genera QR/PDF cuya ruta `/verify/{id}` muestra el resumen.

## References

- parent — _bmad-output/epic-gestor-tramites-publicos/epic-gestor-tramites-publicos.md, section Requirements
- spec — _bmad-output/mvp-spec.md, secciones 3.3, 3.4, 7

## Notes

- Decision recomendada: QR enlaza a `/verify/{id}` (verificable).
- Decision recomendada: guardar pre-cargas en volumen Docker; validar tipo/tamaño.
- Assumption: IDs ciudadanos y respuestas interop son datos seed simulados.
