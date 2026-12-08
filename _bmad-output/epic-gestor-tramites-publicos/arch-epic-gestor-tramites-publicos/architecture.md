# Arquitectura MVP — Gestor Digital de Trámites Públicos

## 1. Stack (gratis hasta el deploy)
- **Frontend/Backend:** Next.js (App Router) + TypeScript
- **DB:** PostgreSQL 16 (Docker)
- **ORM:** Prisma
- **Auth admin:** Auth.js (Credentials) / sesión JWT
- **Validación:** Zod
- **PDF/QR:** pdf-lib + qrcode
- **UI:** Tailwind CSS
- **Infra local:** Docker Compose (`web` + `db` + volumen `uploads`)

## 2. Estructura propuesta
```text
.
├── docker-compose.yml
├── Dockerfile
├── README.md
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/                      # rutas UI (público + admin + verify)
│   │   ├── page.tsx              # P1 catálogo/buscador
│   │   ├── tramites/[slug]/page.tsx      # P2 ficha
│   │   ├── tramites/[slug]/caso/page.tsx # P3 cuestionario
│   │   ├── tramites/[slug]/checklist/page.tsx # P4 checklist/comprobante
│   │   ├── verify/[id]/page.tsx  # P6 verificación
│   │   └── admin/...             # A1-A3
│   ├── app/api/                  # API routes
│   │   ├── procedures/...
│   │   ├── rules/evaluate/route.ts
│   │   ├── interop/citizen/[id]/documents/route.ts  # mock
│   │   ├── submissions/route.ts
│   │   ├── uploads/route.ts
│   │   └── admin/...
│   ├── lib/                      # db, auth, rules-engine, pdf/qr, validators
│   └── components/
└── uploads/                      # volumen Docker (pre-cargas)
```

## 3. Modelo de datos (DER)
```mermaid
erDiagram
    Institution ||--o{ Procedure : has
    Procedure ||--o{ ProcedureVersion : versions
    Procedure ||--o{ Requirement : defines
    Procedure ||--o{ Question : asks
    Question ||--o{ Option : offers
    Question ||--o{ Rule : conditions
    Option ||--o{ Rule : triggers
    Requirement ||--o{ Rule : applies_to
    Procedure ||--o{ Submission : receives
    Submission ||--o{ SubmissionItem : contains
    Requirement ||--o{ SubmissionItem : tracks
    CitizenProfile ||--o{ ValidatedDocument : owns
    AdminUser ||--o{ ProcedureVersion : publishes

    Institution {
      string id PK
      string name
      string category
    }
    Procedure {
      string id PK
      string institutionId FK
      string slug UK
      string name
      string description
      string category
      int estimatedDays
      decimal cost
      string currency
      string validity
      string channel
      string officeAddress
      boolean active
    }
    ProcedureVersion {
      string id PK
      string procedureId FK
      int version
      string status
      datetime publishedAt
      string publishedBy FK
      json snapshot
    }
    Requirement {
      string id PK
      string procedureId FK
      string code
      string name
      string description
      string documentType
      boolean requiredByDefault
      int order
    }
    Question {
      string id PK
      string procedureId FK
      string code
      string text
      string type
      int order
    }
    Option {
      string id PK
      string questionId FK
      string code
      string label
      int order
    }
    Rule {
      string id PK
      string procedureId FK
      string questionId FK
      string optionId FK
      string requirementId FK
      string effect
    }
    CitizenProfile {
      string id PK
      string nationalId UK
      string fullName
    }
    ValidatedDocument {
      string id PK
      string citizenProfileId FK
      string documentType
      string status
      string issuer
      datetime issuedAt
      datetime expiresAt
    }
    Submission {
      string id PK
      string procedureId FK
      string nationalId
      json answers
      string verifyCode UK
      string pdfPath
      string qrPath
      datetime createdAt
    }
    SubmissionItem {
      string id PK
      string submissionId FK
      string requirementId FK
      string status
      boolean uploaded
      string filePath
      string source
    }
    AdminUser {
      string id PK
      string email UK
      string passwordHash
      string name
      string role
    }
```

**Notas del modelo**
- `Rule.effect`: `REQUIRE` | `EXCLUDE` (default por `requiredByDefault`, reglas ajustan).
- `SubmissionItem.status`: `PENDING` | `READY` | `VALIDATED_BY_STATE` | `UPLOADED`.
- `ValidatedDocument` alimenta el mock de interoperabilidad (seed por `nationalId`).

## 4. Motor de reglas (condicional)
1. Cargar preguntas/opciones/requisitos/reglas del trámite.
2. Evaluar respuestas: para cada regla coincidente aplicar `effect` sobre `requirement`.
3. Resultado base = `requiredByDefault`; aplicar reglas => lista final aplicable.
4. Cruzar con interop (`documentType`): si `VALIDATED` => marcar `VALIDATED_BY_STATE` (INV-2).

## 5. Contrato API mock interoperabilidad
`GET /api/interop/citizen/{id}/documents`

**Response 200**
```json
{
  "nationalId": "V-12345678",
  "documents": [
    {
      "documentType": "CEDULA_IDENTIDAD",
      "status": "VALIDATED",
      "issuer": "SAIME",
      "issuedAt": "2024-01-10",
      "expiresAt": "2034-01-10"
    }
  ]
}
```
**Response 404** (ID sin registros): `{"nationalId":"...","documents":[],"message":"No records"}`

## 6. Flujo (diagrama)
```mermaid
sequenceDiagram
    actor C as Ciudadano
    participant UI as Next.js UI
    participant API as API/App
    participant DB as PostgreSQL
    participant INT as Mock Interop

    C->>UI: Busca trámite
    UI->>API: GET /api/procedures?q=
    API->>DB: consulta catálogo
    DB-->>API: trámites
    API-->>UI: listado + ficha

    C->>UI: Responde preguntas
    UI->>API: POST /api/rules/evaluate
    API->>DB: reglas + requisitos
    DB-->>API: datos
    API-->>UI: requisitos aplicables

    C->>UI: Ingresa ID simulado
    UI->>API: GET /api/interop/citizen/{id}/documents
    API->>INT: consulta mock
    INT-->>API: documentos validados
    API->>API: merge por documentType
    API-->>UI: checklist (validado por ente / pendiente)

    C->>UI: Sube archivos + Generar comprobante
    UI->>API: POST /api/submissions
    API->>DB: guarda submission/items + verifyCode
    API-->>UI: PDF/QR + /verify/{id}
```

## 7. Endpoints MVP (resumen)
- Público: `GET /api/procedures`, `GET /api/procedures/:slug`, `POST /api/rules/evaluate`, `GET /api/interop/citizen/:id/documents`, `POST /api/uploads`, `POST /api/submissions`, `GET /api/verify/:id`
- Admin (auth): `POST /api/admin/login`, CRUD `procedures/requirements/questions/rules`, `POST /api/admin/procedures/:id/publish`

## 8. Seguridad / integridad (mínimo)
- Auth + sesión para admin; rutas admin protegidas por middleware.
- Validación Zod en inputs; límite de tamaño/tipo en uploads.
- Versionado por `ProcedureVersion` + `publishedAt`.
- `verifyCode` aleatorio (no adivinable) para comprobante.
- Sin datos reales de ciudadanos; solo seeds simulados.

## 9. Mapeo a historias
- S1: esquema base + seeds + catálogo/ficha + Docker.
- S2: Question/Option/Rule + endpoint evaluate.
- S3: mock interop + submission/items + uploads + PDF/QR + verify.
- S4: AdminUser/Auth + CRUD + publish/versionado.
