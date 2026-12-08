# UX Flow mínimo — Gestor Digital de Trámites Públicos (MVP)

## Principio
Guía clara, oficial y tranquila. El ciudadano siempre sabe: **qué trámite eligió, qué aplica a su caso, qué ya validó el Estado y qué le falta**.

## Flujo principal (demo 5 min)
1. **Inicio/Buscador** → buscar/filtrar trámite → abrir ficha.
2. **Ficha del trámite** → ver info clave → CTA “Ver mis requisitos”.
3. **Mi caso exacto** (2–4 preguntas) → lista de requisitos se ajusta en vivo.
4. **Cero duplicidad** → ingresar ID simulado → requisitos validados por otro ente se marcan como “No necesitas consignarlo”.
5. **Checklist + pre-carga** → marcar listos / subir archivos (tipo/tamaño) → generar comprobante.
6. **Comprobante QR/PDF** → muestra resumen + QR con `/verify/{id}`.
7. **Verificación** (`/verify/{id}`) → muestra resumen público de pre-validación.
8. **Admin** → login → editar trámite/requisito/regla → cambio visible en vista pública.

## Mapa de pantallas

### Público
- **P1 Inicio / Catálogo**
  - Buscador (palabra clave). Filtros: institución, categoría.
  - Cards/lista: nombre trámite, institución, categoría, tiempo/costo corto.
  - Estado vacío: “No encontramos trámites. Prueba otra palabra o filtro.”
- **P2 Ficha de trámite**
  - Encabezado: trámite + institución.
  - Datos: tiempo estimado, costo/aranceles, vigencia, canal, ubicación/oficina.
  - Bloque “Antes de ir” (resumen).
  - CTA principal: **Ver mis requisitos**.
- **P3 Mi caso exacto (cuestionario)**
  - Stepper simple (2–4 preguntas, una por vez o en bloque corto).
  - Al responder: panel derecho/abajo “Requisitos para tu caso” se actualiza.
  - Cada requisito: nombre, descripción corta, etiqueta “Aplica a tu caso”.
- **P4 Checklist + Cero duplicidad + Comprobante**
  - Campo “ID ciudadano (simulado)” + botón “Consultar documentos validados”.
  - Lista requisitos:
    - ✅ **Validado por [ente]** — “No necesitas consignarlo” (bloqueado, con ícono).
    - ⬜ Pendiente — checkbox “Ya lo tengo” + subir archivo (PDF/JPG/PNG, máx. tamaño).
  - Validación upload: error claro (“Formato no permitido / Archivo muy grande”).
  - CTA: **Generar comprobante**.
- **P5 Comprobante generado**
  - Resumen: trámite, caso (respuestas), pendientes, validados por ente, fecha/versión.
  - QR + botón “Descargar PDF” + enlace `/verify/{id}`.
- **P6 Verificación `/verify/{id}`**
  - Muestra comprobante válido/no encontrado + resumen de pre-validación.

### Admin
- **A1 Login**
  - Usuario/contraseña (seed). Error: “Credenciales inválidas”.
- **A2 Listado de trámites**
  - Tabla/cards con búsqueda, estado/versión, botón “Editar”, “Nuevo trámite”.
- **A3 Editor de trámite**
  - Tabs/secciones: Datos generales | Requisitos | Preguntas y reglas | Versionado/publicación.
  - Requisitos: alta/edición/eliminar, tipo documento, obligatorio condicional.
  - Reglas: “Si pregunta X = opción Y => aplica requisito Z”.
  - Botón **Guardar versión** (muestra fecha/versión).

## Estados clave (edge)
- Cargando: skeleton en catálogo/ficha.
- Sin resultados (búsqueda/filtro).
- Error API interop: “No pudimos consultar ahora. Puedes continuar con tu checklist manual.”
- ID sin registros: “No se encontraron documentos validados; trae los recaudos indicados.”
- Upload inválido (tipo/tamaño) / éxito.
- Sesión admin expirada → volver a login.
- Comprobante no encontrado (404 verificación).

## Componentes UI mínimos
- Header con nombre del portal + enlace “Administración”.
- Barra de búsqueda + chips de filtros.
- Card de trámite / ficha con definiciones claras.
- Stepper/preguntas tipo radio.
- Lista de requisitos con badges (Aplica / Validado por ente / Pendiente).
- Uploader con mensaje de validación.
- Resumen/comprobante imprimible (PDF).
- Toasts/alerts para éxito/error.

## Notas de accesibilidad (opt-in ligero)
- Etiquetas visibles en inputs, foco claro, botones con texto explícito, mensajes de error en texto (no solo color). (Sin ceremonia WCAG completa salvo que se pida.) 
