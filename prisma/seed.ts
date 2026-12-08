import { PrismaClient } from "@prisma/client";
import { createHash } from "crypto";

const prisma = new PrismaClient();

function hashPassword(pw: string) {
  return createHash("sha256").update(pw).digest("hex");
}

async function main() {
  await prisma.submissionItem.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.validatedDocument.deleteMany();
  await prisma.citizenProfile.deleteMany();
  await prisma.rule.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.requirement.deleteMany();
  await prisma.procedureVersion.deleteMany();
  await prisma.procedure.deleteMany();
  await prisma.institution.deleteMany();
  await prisma.adminUser.deleteMany();

  const saime = await prisma.institution.create({ data: { name: "SAIME", category: "Identidad" } });
  const registro = await prisma.institution.create({ data: { name: "Registro Civil", category: "Registros" } });
  const saren = await prisma.institution.create({ data: { name: "SAREN", category: "Registros" } });

  const adminEmail = process.env.ADMIN_EMAIL || "admin@tramites.gob";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  await prisma.adminUser.create({
    data: { email: adminEmail, passwordHash: hashPassword(adminPassword), name: "Funcionario Admin", role: "admin" },
  });

  // Citizen with validated docs (interop demo)
  await prisma.citizenProfile.create({
    data: {
      nationalId: "V-12345678",
      fullName: "María Pérez",
      documents: {
        create: [
          { documentType: "CEDULA_IDENTIDAD", status: "VALIDATED", issuer: "SAIME", issuedAt: new Date("2024-01-10"), expiresAt: new Date("2034-01-10") },
          { documentType: "PARTIDA_NACIMIENTO", status: "VALIDATED", issuer: "Registro Civil", issuedAt: new Date("2020-05-20") },
        ],
      },
    },
  });
  await prisma.citizenProfile.create({
    data: { nationalId: "V-87654321", fullName: "Juan Gómez", documents: { create: [] } },
  });

  // Procedure 1: Cédula (SAIME)
  const cedula = await prisma.procedure.create({
    data: {
      institutionId: saime.id, slug: "solicitud-cedula-identidad", name: "Solicitud de Cédula de Identidad",
      description: "Trámite para obtener o renovar la cédula de identidad.",
      category: "Identidad", estimatedDays: 15, cost: 0, currency: "VES", validity: "10 años",
      channel: "Presencial", officeAddress: "Oficina SAIME principal",
      requirements: { create: [
        { code: "R1", name: "Partida de nacimiento", description: "Partida de nacimiento original.", documentType: "PARTIDA_NACIMIENTO", requiredByDefault: true, order: 1 },
        { code: "R2", name: "Cédula anterior", description: "Cédula anterior (si es renovación).", documentType: "CEDULA_IDENTIDAD_ANTERIOR", requiredByDefault: false, order: 2 },
        { code: "R3", name: "Constancia de extravío", description: "Constancia ante autoridad competente (si es extravío).", documentType: "CONSTANCIA_EXTRAVIO", requiredByDefault: false, order: 3 },
        { code: "R4", name: "Foto tipo carnet", description: "Foto reciente fondo blanco.", documentType: "FOTO_CARNET", requiredByDefault: true, order: 4 },
      ]},
      questions: { create: [
        { code: "Q1", text: "¿Qué tipo de solicitud realiza?", type: "single", order: 1,
          options: { create: [
            { code: "PRIMERA_VEZ", label: "Primera vez", order: 1 },
            { code: "RENOVACION", label: "Renovación", order: 2 },
            { code: "EXTRAVIO", label: "Extravío", order: 3 },
          ]}},
        { code: "Q2", text: "¿El solicitante es mayor de edad?", type: "single", order: 2,
          options: { create: [
            { code: "SI", label: "Sí", order: 1 },
            { code: "NO", label: "No (requiere representante)", order: 2 },
          ]}},
      ]},
    },
    include: { requirements: true, questions: { include: { options: true } } },
  });
  const cedQ1 = cedula.questions.find(q=>q.code==="Q1")!;
  const cedQ1Ren = cedQ1.options.find(o=>o.code==="RENOVACION")!;
  const cedQ1Ext = cedQ1.options.find(o=>o.code==="EXTRAVIO")!;
  const cedR2 = cedula.requirements.find(r=>r.code==="R2")!;
  const cedR3 = cedula.requirements.find(r=>r.code==="R3")!;
  await prisma.rule.createMany({ data: [
    { procedureId: cedula.id, questionId: cedQ1.id, optionId: cedQ1Ren.id, requirementId: cedR2.id, effect: "REQUIRE" },
    { procedureId: cedula.id, questionId: cedQ1.id, optionId: cedQ1Ext.id, requirementId: cedR3.id, effect: "REQUIRE" },
  ]});

  // Procedure 2: Pasaporte (SAIME)
  const pasaporte = await prisma.procedure.create({
    data: {
      institutionId: saime.id, slug: "solicitud-pasaporte", name: "Solicitud de Pasaporte",
      description: "Trámite para obtención o renovación de pasaporte.",
      category: "Identidad", estimatedDays: 30, cost: 0, currency: "VES", validity: "5/10 años",
      channel: "Presencial", officeAddress: "Oficina SAIME principal",
      requirements: { create: [
        { code: "R1", name: "Cédula de identidad vigente", description: "Cédula laminada vigente.", documentType: "CEDULA_IDENTIDAD", requiredByDefault: true, order: 1 },
        { code: "R2", name: "Pasaporte anterior", description: "Pasaporte anterior (si es renovación).", documentType: "PASAPORTE_ANTERIOR", requiredByDefault: false, order: 2 },
        { code: "R3", name: "Planilla de solicitud", description: "Planilla generada por el sistema.", documentType: "PLANILLA_SOLICITUD", requiredByDefault: true, order: 3 },
      ]},
      questions: { create: [
        { code: "Q1", text: "¿Es primera vez o renovación?", type: "single", order: 1,
          options: { create: [
            { code: "PRIMERA_VEZ", label: "Primera vez", order: 1 },
            { code: "RENOVACION", label: "Renovación", order: 2 },
          ]}},
      ]},
    },
    include: { requirements: true, questions: { include: { options: true } } },
  });
  const pasQ1 = pasaporte.questions.find(q=>q.code==="Q1")!;
  const pasRen = pasQ1.options.find(o=>o.code==="RENOVACION")!;
  const pasR2 = pasaporte.requirements.find(r=>r.code==="R2")!;
  await prisma.rule.create({ data: { procedureId: pasaporte.id, questionId: pasQ1.id, optionId: pasRen.id, requirementId: pasR2.id, effect: "REQUIRE" } });

  // Procedure 3: Partida de nacimiento (Registro Civil)
  await prisma.procedure.create({
    data: {
      institutionId: registro.id, slug: "solicitud-partida-nacimiento", name: "Solicitud de Partida de Nacimiento",
      description: "Solicitud de copia certificada de partida de nacimiento.",
      category: "Registros", estimatedDays: 5, cost: 0, currency: "VES", validity: "Permanente",
      channel: "Presencial/En línea", officeAddress: "Registro Civil municipal",
      requirements: { create: [
        { code: "R1", name: "Cédula del solicitante", description: "Cédula de identidad del solicitante.", documentType: "CEDULA_IDENTIDAD", requiredByDefault: true, order: 1 },
        { code: "R2", name: "Datos del registrado", description: "Nombre completo y fecha aproximada de nacimiento.", documentType: "DATOS_REGISTRADO", requiredByDefault: true, order: 2 },
      ]},
      questions: { create: [
        { code: "Q1", text: "¿El solicitante es el titular?", type: "single", order: 1,
          options: { create: [
            { code: "TITULAR", label: "Sí, soy el titular", order: 1 },
            { code: "TERCERO", label: "No, soy tercero autorizado", order: 2 },
          ]}},
      ]},
    }
  });

  // Procedure 4: Acta de matrimonio (Registro Civil)
  await prisma.procedure.create({
    data: {
      institutionId: registro.id, slug: "solicitud-acta-matrimonio", name: "Solicitud de Acta de Matrimonio",
      description: "Solicitud de copia certificada de acta de matrimonio.",
      category: "Registros", estimatedDays: 5, cost: 0, currency: "VES", validity: "Permanente",
      channel: "Presencial", officeAddress: "Registro Civil municipal",
      requirements: { create: [
        { code: "R1", name: "Cédula del solicitante", description: "Cédula de identidad del solicitante.", documentType: "CEDULA_IDENTIDAD", requiredByDefault: true, order: 1 },
        { code: "R2", name: "Datos del matrimonio", description: "Nombres de cónyuges y fecha aproximada.", documentType: "DATOS_MATRIMONIO", requiredByDefault: true, order: 2 },
      ]},
      questions: { create: [
        { code: "Q1", text: "¿Es uno de los cónyuges quien solicita?", type: "single", order: 1,
          options: { create: [
            { code: "CONYUGE", label: "Sí", order: 1 },
            { code: "TERCERO", label: "No, tercero autorizado", order: 2 },
          ]}},
      ]},
    }
  });

  // Procedure 5: Copia certificada (SAREN)
  await prisma.procedure.create({
    data: {
      institutionId: saren.id, slug: "solicitud-copia-certificada-documento", name: "Solicitud de Copia Certificada de Documento",
      description: "Solicitud de copia certificada de documento registrado en SAREN.",
      category: "Registros", estimatedDays: 7, cost: 0, currency: "VES", validity: "Según documento",
      channel: "Presencial", officeAddress: "Oficina SAREN regional",
      requirements: { create: [
        { code: "R1", name: "Cédula del solicitante", description: "Cédula de identidad vigente.", documentType: "CEDULA_IDENTIDAD", requiredByDefault: true, order: 1 },
        { code: "R2", name: "Número de documento/protocolo", description: "Datos de registro del documento.", documentType: "DATOS_DOCUMENTO", requiredByDefault: true, order: 2 },
        { code: "R3", name: "Poder o autorización", description: "Si no es titular, poder notariado.", documentType: "PODER_NOTARIADO", requiredByDefault: false, order: 3 },
      ]},
      questions: { create: [
        { code: "Q1", text: "¿Quién solicita la copia?", type: "single", order: 1,
          options: { create: [
            { code: "TITULAR", label: "Titular del documento", order: 1 },
            { code: "APODERADO", label: "Apoderado/tercero", order: 2 },
          ]}},
      ]},
    },
    include: { requirements: true, questions: { include: { options: true } } },
  });
  const copia = await prisma.procedure.findFirst({ where: { slug: "solicitud-copia-certificada-documento" }, include: { requirements: true, questions: { include: { options: true } } } });
  if (copia) {
    const q1 = copia.questions.find(q=>q.code==="Q1")!;
    const ap = q1.options.find(o=>o.code==="APODERADO")!;
    const r3 = copia.requirements.find(r=>r.code==="R3")!;
    await prisma.rule.create({ data: { procedureId: copia.id, questionId: q1.id, optionId: ap.id, requirementId: r3.id, effect: "REQUIRE" } });
  }

  console.log("Seed completado: 3 instituciones, 5 trámites, 2 ciudadanos, admin.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
