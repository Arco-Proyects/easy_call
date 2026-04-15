const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding QFLOW database...');

  // ─── Special Conditions (global) ─────────────────────────────
  const conditions = await Promise.all([
    prisma.specialCondition.upsert({
      where: { id: 'sc-embarazo' },
      update: {},
      create: { id: 'sc-embarazo', name: 'Embarazo', icon: '🤰', description: 'Persona embarazada', isGlobal: true },
    }),
    prisma.specialCondition.upsert({
      where: { id: 'sc-discapacidad' },
      update: {},
      create: { id: 'sc-discapacidad', name: 'Discapacidad', icon: '♿', description: 'Persona con discapacidad', isGlobal: true },
    }),
    prisma.specialCondition.upsert({
      where: { id: 'sc-adulto-mayor' },
      update: {},
      create: { id: 'sc-adulto-mayor', name: 'Adulto Mayor', icon: '👴', description: 'Persona mayor de 65 años', isGlobal: true },
    }),
    prisma.specialCondition.upsert({
      where: { id: 'sc-oncologia' },
      update: {},
      create: { id: 'sc-oncologia', name: 'Oncología', icon: '🎗️', description: 'Paciente oncológico', isGlobal: true },
    }),
  ]);
  console.log('✅ Special conditions created');

  // ─── Superadmin ───────────────────────────────────────────────
  const superadminPwd = await bcrypt.hash('superadmin123', 10);
  await prisma.user.upsert({
    where: { email: 'super@qflow.app' },
    update: {},
    create: {
      email: 'super@qflow.app',
      password: superadminPwd,
      name: 'Super Admin',
      role: 'SUPERADMIN',
    },
  });
  console.log('✅ Superadmin created: super@qflow.app / superadmin123');

  // ─── Demo Tenant: Clínica San José ───────────────────────────
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'clinica-san-jose' },
    update: {},
    create: {
      id: 'tenant-clinica',
      name: 'Clínica San José',
      slug: 'clinica-san-jose',
      primaryColor: '#1E40AF',
      secondaryColor: '#059669',
      logoUrl: null,
    },
  });
  console.log('✅ Tenant created: Clínica San José');

  // ─── Priority Levels ─────────────────────────────────────────
  const levelNormal = await prisma.priorityLevel.upsert({
    where: { id: 'pl-normal' },
    update: {},
    create: { id: 'pl-normal', tenantId: tenant.id, name: 'Normal', weight: 1, color: '#6B7280', isDefault: true },
  });
  const levelPreferencial = await prisma.priorityLevel.upsert({
    where: { id: 'pl-preferencial' },
    update: {},
    create: { id: 'pl-preferencial', tenantId: tenant.id, name: 'Preferencial', weight: 2, color: '#F59E0B', isDefault: false },
  });
  const levelUrgencia = await prisma.priorityLevel.upsert({
    where: { id: 'pl-urgencia' },
    update: {},
    create: { id: 'pl-urgencia', tenantId: tenant.id, name: 'Urgencia', weight: 3, color: '#EF4444', isDefault: false },
  });
  console.log('✅ Priority levels created');

  // ─── Priority Rules ───────────────────────────────────────────
  await prisma.priorityRule.upsert({
    where: { id: 'pr-any-condition' },
    update: {},
    create: {
      id: 'pr-any-condition',
      tenantId: tenant.id,
      attribute: 'special_condition',
      operator: 'is_any',
      value: 'any',
      priorityLevelId: levelPreferencial.id,
      sortOrder: 1,
    },
  });
  console.log('✅ Priority rules created');

  // ─── Admin user for tenant ────────────────────────────────────
  const adminPwd = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@clinicasanjose.com' },
    update: {},
    create: {
      email: 'admin@clinicasanjose.com',
      password: adminPwd,
      name: 'Admin Clínica',
      role: 'ADMIN',
      tenantId: tenant.id,
    },
  });

  const operatorPwd = await bcrypt.hash('operador123', 10);
  await prisma.user.upsert({
    where: { email: 'operador@clinicasanjose.com' },
    update: {},
    create: {
      email: 'operador@clinicasanjose.com',
      password: operatorPwd,
      name: 'Operador 1',
      role: 'OPERATOR',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Users created: admin@clinicasanjose.com / admin123, operador@clinicasanjose.com / operador123');

  // ─── Branch ───────────────────────────────────────────────────
  const branch = await prisma.branch.upsert({
    where: { id: 'branch-central' },
    update: {},
    create: {
      id: 'branch-central',
      tenantId: tenant.id,
      name: 'Sede Central',
      address: 'Av. Corrientes 1234, Buenos Aires',
      phone: '+54 11 4567-8901',
    },
  });
  console.log('✅ Branch created: Sede Central');

  // ─── KioskConfig ─────────────────────────────────────────────
  const kioskTexts = {
    es: {
      welcomeTitle: '¡Bienvenidos a Clínica San José!',
      welcomeSubtitle: 'Tocá la pantalla para comenzar',
      welcomeButton: 'Comenzar',
      identifyTitle: '¿Cómo querés identificarte?',
      identifySubtitle: 'Tu turno aparecerá en pantalla',
      identifyDni: 'Ingresar mi DNI',
      identifyAnonymous: 'Continuar sin identificarme',
      identifyDniTitle: 'Ingresá tu número de DNI',
      serviceTitle: '¿Qué necesitás hoy?',
      serviceSubtitle: 'Elegí el servicio que buscás',
      conditionTitle: '¿Tenés alguna condición especial?',
      conditionSubtitle: 'Esto nos ayuda a atenderte mejor',
      conditionNone: 'No, ninguna',
      confirmTitle: 'Revisá tu turno',
      confirmSubtitle: '¿Todo está bien?',
      confirmButton: 'Confirmar turno',
      successTitle: '¡Listo!',
      successSubtitle: 'Te llamaremos cuando sea tu turno',
      successBack: 'Volver al inicio',
    },
    en: {
      welcomeTitle: 'Welcome to Clínica San José!',
      welcomeSubtitle: 'Tap the screen to start',
      welcomeButton: 'Start',
      identifyTitle: 'How would you like to identify yourself?',
      identifySubtitle: 'Your ticket number will appear on screen',
      identifyDni: 'Enter my ID number',
      identifyAnonymous: 'Continue anonymously',
      identifyDniTitle: 'Enter your ID number',
      serviceTitle: 'What do you need today?',
      serviceSubtitle: 'Choose the service you\'re looking for',
      conditionTitle: 'Do you have any special condition?',
      conditionSubtitle: 'This helps us serve you better',
      conditionNone: 'No, none',
      confirmTitle: 'Review your ticket',
      confirmSubtitle: 'Is everything correct?',
      confirmButton: 'Confirm ticket',
      successTitle: 'Done!',
      successSubtitle: 'We\'ll call you when it\'s your turn',
      successBack: 'Back to start',
    },
    pt: {
      welcomeTitle: 'Bem-vindo à Clínica San José!',
      welcomeSubtitle: 'Toque na tela para começar',
      welcomeButton: 'Começar',
      identifyTitle: 'Como você quer se identificar?',
      identifySubtitle: 'Seu número de senha aparecerá na tela',
      identifyDni: 'Informar meu CPF',
      identifyAnonymous: 'Continuar sem me identificar',
      identifyDniTitle: 'Digite seu número de CPF',
      serviceTitle: 'O que você precisa hoje?',
      serviceSubtitle: 'Escolha o serviço que procura',
      conditionTitle: 'Você tem alguma condição especial?',
      conditionSubtitle: 'Isso nos ajuda a atendê-lo melhor',
      conditionNone: 'Não, nenhuma',
      confirmTitle: 'Revise sua senha',
      confirmSubtitle: 'Está tudo certo?',
      confirmButton: 'Confirmar senha',
      successTitle: 'Pronto!',
      successSubtitle: 'Vamos chamá-lo quando for sua vez',
      successBack: 'Voltar ao início',
    },
  };

  await prisma.kioskConfig.upsert({
    where: { branchId: branch.id },
    update: { languages: ['es', 'en', 'pt'], texts: kioskTexts },
    create: {
      branchId: branch.id,
      languages: ['es', 'en', 'pt'],
      defaultLanguage: 'es',
      allowAnonymous: true,
      showSpecialConditions: true,
      autoResetSeconds: 60,
      texts: kioskTexts,
    },
  });
  console.log('✅ KioskConfig created');

  // ─── Sectors ──────────────────────────────────────────────────
  const sectorConsultorios = await prisma.sector.upsert({
    where: { id: 'sector-consultorios' },
    update: {},
    create: { id: 'sector-consultorios', branchId: branch.id, name: 'Consultorios' },
  });
  const sectorLab = await prisma.sector.upsert({
    where: { id: 'sector-laboratorio' },
    update: {},
    create: { id: 'sector-laboratorio', branchId: branch.id, name: 'Laboratorio' },
  });
  const sectorAdmin = await prisma.sector.upsert({
    where: { id: 'sector-administracion' },
    update: {},
    create: { id: 'sector-administracion', branchId: branch.id, name: 'Administración' },
  });
  console.log('✅ Sectors created');

  // ─── Resources ────────────────────────────────────────────────
  await Promise.all([
    prisma.resource.upsert({ where: { id: 'res-c1' }, update: {}, create: { id: 'res-c1', sectorId: sectorConsultorios.id, name: 'Consultorio 1' } }),
    prisma.resource.upsert({ where: { id: 'res-c2' }, update: {}, create: { id: 'res-c2', sectorId: sectorConsultorios.id, name: 'Consultorio 2' } }),
    prisma.resource.upsert({ where: { id: 'res-c3' }, update: {}, create: { id: 'res-c3', sectorId: sectorConsultorios.id, name: 'Consultorio 3' } }),
    prisma.resource.upsert({ where: { id: 'res-lab' }, update: {}, create: { id: 'res-lab', sectorId: sectorLab.id, name: 'Laboratorio' } }),
    prisma.resource.upsert({ where: { id: 'res-v1' }, update: {}, create: { id: 'res-v1', sectorId: sectorAdmin.id, name: 'Ventanilla 1' } }),
    prisma.resource.upsert({ where: { id: 'res-v2' }, update: {}, create: { id: 'res-v2', sectorId: sectorAdmin.id, name: 'Ventanilla 2' } }),
  ]);
  console.log('✅ Resources created');

  // ─── Services & Queues ────────────────────────────────────────
  const servicesData = [
    { id: 'svc-general', name: 'Consulta Médica General', icon: '🩺', avgAttentionMinutes: 15, sortOrder: 1, sectorId: sectorConsultorios.id, prefix: 'C' },
    { id: 'svc-pediatria', name: 'Pediatría', icon: '👶', avgAttentionMinutes: 20, sortOrder: 2, sectorId: sectorConsultorios.id, prefix: 'P' },
    { id: 'svc-cardiologia', name: 'Cardiología', icon: '❤️', avgAttentionMinutes: 25, sortOrder: 3, sectorId: sectorConsultorios.id, prefix: 'K' },
    { id: 'svc-traumatologia', name: 'Traumatología', icon: '🦴', avgAttentionMinutes: 20, sortOrder: 4, sectorId: sectorConsultorios.id, prefix: 'T' },
    { id: 'svc-laboratorio', name: 'Laboratorio', icon: '🧪', avgAttentionMinutes: 10, sortOrder: 5, sectorId: sectorLab.id, prefix: 'L' },
    { id: 'svc-facturacion', name: 'Facturación y Caja', icon: '💳', avgAttentionMinutes: 8, sortOrder: 6, sectorId: sectorAdmin.id, prefix: 'F' },
  ];

  for (const svc of servicesData) {
    const { sectorId, prefix, ...serviceFields } = svc;
    const service = await prisma.service.upsert({
      where: { id: svc.id },
      update: {},
      create: { ...serviceFields, branchId: branch.id },
    });
    await prisma.queue.upsert({
      where: { serviceId: service.id },
      update: {},
      create: { serviceId: service.id, sectorId, prefix },
    });
  }
  console.log('✅ Services & Queues created');

  // ─── Branch Special Conditions ────────────────────────────────
  for (const condition of conditions) {
    await prisma.branchSpecialCondition.upsert({
      where: { branchId_specialConditionId: { branchId: branch.id, specialConditionId: condition.id } },
      update: {},
      create: { branchId: branch.id, specialConditionId: condition.id, isEnabled: true },
    });
  }
  console.log('✅ Branch special conditions linked');

  console.log('\n🎉 Seed complete!\n');
  console.log('─────────────────────────────────────────');
  console.log('👤 Superadmin:  super@qflow.app / superadmin123');
  console.log('👤 Admin:       admin@clinicasanjose.com / admin123');
  console.log('👤 Operador:    operador@clinicasanjose.com / operador123');
  console.log('🏥 Tenant:      clinica-san-jose');
  console.log('🏢 Branch ID:   branch-central');
  console.log('─────────────────────────────────────────\n');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
