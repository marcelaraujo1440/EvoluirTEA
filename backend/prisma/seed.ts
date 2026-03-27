import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin professional
  const adminPassword = await bcrypt.hash('Admin@2024!', 12);
  const admin = await prisma.professional.upsert({
    where: { email: 'admin@evoluirtea.com.br' },
    update: {},
    create: {
      email: 'admin@evoluirtea.com.br',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'EvoluirTEA',
      role: 'ADMIN',
      specialization: 'EDUCATION',
      organization: 'EvoluirTEA',
      bio: 'Administrador do sistema EvoluirTEA',
      isActive: true,
    },
  });
  console.log(`  ✅ Admin user created: ${admin.email}`);

  // Create demo professionals
  const demoPassword = await bcrypt.hash('Demo@2024!', 12);

  const therapist = await prisma.professional.upsert({
    where: { email: 'terapeuta@evoluirtea.com.br' },
    update: {},
    create: {
      email: 'terapeuta@evoluirtea.com.br',
      passwordHash: demoPassword,
      firstName: 'Maria',
      lastName: 'Silva',
      role: 'THERAPIST',
      specialization: 'ABA',
      licenseNumber: 'CRP-12345',
      phone: '(11) 99999-0001',
      organization: 'Clínica Evoluir',
      bio: 'Terapeuta ABA com 10 anos de experiência em intervenção precoce.',
      isActive: true,
    },
  });
  console.log(`  ✅ Therapist created: ${therapist.email}`);

  const speechTherapist = await prisma.professional.upsert({
    where: { email: 'fono@evoluirtea.com.br' },
    update: {},
    create: {
      email: 'fono@evoluirtea.com.br',
      passwordHash: demoPassword,
      firstName: 'Ana',
      lastName: 'Santos',
      role: 'THERAPIST',
      specialization: 'SPEECH_THERAPY',
      licenseNumber: 'CRFa-54321',
      phone: '(11) 99999-0002',
      organization: 'Clínica Evoluir',
      bio: 'Fonoaudióloga especializada em comunicação alternativa e aumentativa.',
      isActive: true,
    },
  });
  console.log(`  ✅ Speech therapist created: ${speechTherapist.email}`);

  const educator = await prisma.professional.upsert({
    where: { email: 'educador@evoluirtea.com.br' },
    update: {},
    create: {
      email: 'educador@evoluirtea.com.br',
      passwordHash: demoPassword,
      firstName: 'Carlos',
      lastName: 'Oliveira',
      role: 'EDUCATOR',
      specialization: 'EDUCATION',
      phone: '(11) 99999-0003',
      organization: 'Escola Inclusiva Horizonte',
      bio: 'Educador especializado em inclusão escolar de crianças autistas.',
      isActive: true,
    },
  });
  console.log(`  ✅ Educator created: ${educator.email}`);

  // Create demo students
  const student1 = await prisma.student.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      firstName: 'Lucas',
      lastName: 'Pereira',
      dateOfBirth: new Date('2019-03-15'),
      ageGroup: 'EARLY_CHILDHOOD',
      autismLevel: 'LEVEL_2',
      gender: 'Masculino',
      guardianName: 'Fernanda Pereira',
      guardianPhone: '(11) 98888-0001',
      guardianEmail: 'fernanda@email.com',
      diagnosisDate: new Date('2021-06-01'),
      diagnosisDetails: 'TEA Nível 2 - Necessita suporte substancial',
      sensoryProfile: {
        auditory: 'hipersensível',
        visual: 'típico',
        tactile: 'hipossensível',
        vestibular: 'busca sensorial',
        notes: 'Sensível a ruídos altos, busca estímulos táteis',
      },
      communicationProfile: {
        verbal: 'parcialmente verbal',
        expressiveLevel: 'palavras isoladas e frases curtas',
        receptiveLevel: 'compreende instruções simples',
        aac: 'usa PECS',
        notes: 'Usa aproximadamente 50 palavras funcionais',
      },
      strengths: ['Memória visual', 'Reconhecimento de padrões', 'Interesse por números'],
      challenges: ['Comunicação verbal', 'Interação social', 'Transições entre atividades'],
      interests: ['Dinossauros', 'Trens', 'Números', 'Cores'],
    },
  });
  console.log(`  ✅ Student created: ${student1.firstName} ${student1.lastName}`);

  const student2 = await prisma.student.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      firstName: 'Sofia',
      lastName: 'Costa',
      dateOfBirth: new Date('2015-08-22'),
      ageGroup: 'CHILDREN',
      autismLevel: 'LEVEL_1',
      gender: 'Feminino',
      guardianName: 'Roberto Costa',
      guardianPhone: '(11) 98888-0002',
      guardianEmail: 'roberto@email.com',
      diagnosisDate: new Date('2020-01-15'),
      diagnosisDetails: 'TEA Nível 1 - Necessita suporte',
      sensoryProfile: {
        auditory: 'típico',
        visual: 'busca sensorial',
        tactile: 'hipersensível',
        vestibular: 'típico',
        notes: 'Evita texturas específicas, fascínio por luzes',
      },
      communicationProfile: {
        verbal: 'verbal',
        expressiveLevel: 'frases complexas',
        receptiveLevel: 'compreende instruções complexas',
        aac: 'não utiliza',
        notes: 'Dificuldade com linguagem figurada e sarcasmo',
      },
      strengths: ['Leitura avançada', 'Desenho', 'Conhecimento sobre animais'],
      challenges: ['Habilidades sociais', 'Flexibilidade cognitiva', 'Regulação emocional'],
      interests: ['Animais marinhos', 'Desenho', 'Livros', 'Natureza'],
    },
  });
  console.log(`  ✅ Student created: ${student2.firstName} ${student2.lastName}`);

  // Assign professionals to students
  await prisma.studentProfessional.upsert({
    where: {
      studentId_professionalId: {
        studentId: student1.id,
        professionalId: therapist.id,
      },
    },
    update: {},
    create: {
      studentId: student1.id,
      professionalId: therapist.id,
      isPrimary: true,
    },
  });

  await prisma.studentProfessional.upsert({
    where: {
      studentId_professionalId: {
        studentId: student1.id,
        professionalId: speechTherapist.id,
      },
    },
    update: {},
    create: {
      studentId: student1.id,
      professionalId: speechTherapist.id,
    },
  });

  await prisma.studentProfessional.upsert({
    where: {
      studentId_professionalId: {
        studentId: student2.id,
        professionalId: therapist.id,
      },
    },
    update: {},
    create: {
      studentId: student2.id,
      professionalId: therapist.id,
      isPrimary: true,
    },
  });

  await prisma.studentProfessional.upsert({
    where: {
      studentId_professionalId: {
        studentId: student2.id,
        professionalId: educator.id,
      },
    },
    update: {},
    create: {
      studentId: student2.id,
      professionalId: educator.id,
    },
  });

  console.log('  ✅ Professional assignments created');

  // Create demo goals
  const goal1 = await prisma.goal.create({
    data: {
      studentId: student1.id,
      professionalId: therapist.id,
      title: 'Aumentar vocabulário expressivo',
      description: 'Aumentar o vocabulário expressivo de 50 para 100 palavras funcionais',
      category: 'COMMUNICATION',
      timeframe: 'MEDIUM_TERM',
      status: 'IN_PROGRESS',
      currentProgress: 35,
      targetValue: 100,
      currentValue: 67,
      unit: 'palavras',
      successCriteria: 'Uso espontâneo de 100 palavras diferentes em contextos naturais',
      baselineData: '50 palavras funcionais documentadas na avaliação inicial',
    },
  });

  const goal2 = await prisma.goal.create({
    data: {
      studentId: student1.id,
      professionalId: therapist.id,
      title: 'Tolerar transições entre atividades',
      description: 'Realizar transições entre atividades com suporte visual e sem comportamentos disruptivos',
      category: 'BEHAVIORAL',
      timeframe: 'SHORT_TERM',
      status: 'IN_PROGRESS',
      currentProgress: 60,
      successCriteria: '4 em cada 5 transições sem comportamento disruptivo por 3 semanas consecutivas',
    },
  });

  const goal3 = await prisma.goal.create({
    data: {
      studentId: student2.id,
      professionalId: therapist.id,
      title: 'Desenvolver habilidades de conversação',
      description: 'Manter uma conversa recíproca de pelo menos 4 turnos sobre temas variados',
      category: 'SOCIAL_SKILLS',
      timeframe: 'LONG_TERM',
      status: 'IN_PROGRESS',
      currentProgress: 45,
      successCriteria: 'Manter 4+ turnos de conversa em 3 de 5 oportunidades',
    },
  });

  console.log('  ✅ Goals created');

  // Create demo sessions
  const now = new Date();
  const sessions = [
    {
      studentId: student1.id,
      professionalId: therapist.id,
      title: 'Sessão ABA - Comunicação funcional',
      description: 'Treino de mando e tato com reforçamento natural',
      date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      startTime: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      endTime: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      duration: 60,
      status: 'COMPLETED' as const,
      activitiesPerformed: 'Treino de mando para itens desejados, treino de tato com figuras de dinossauros',
      targetSkills: ['Comunicação expressiva', 'Mando', 'Tato'],
      methodsUsed: ['DTT', 'NET', 'Reforçamento positivo'],
      materialsUsed: ['Cartões PECS', 'Figuras de dinossauros', 'Brinquedos motivadores'],
      performanceRating: 4,
      engagementLevel: 4,
      behaviorNotes: 'Lucas demonstrou boa motivação durante o treino com dinossauros',
      progressNotes: 'Utilizou 3 novos mandos de forma espontânea',
      observations: 'Excelente resposta ao uso de interesses restritos como motivador',
    },
    {
      studentId: student1.id,
      professionalId: therapist.id,
      title: 'Sessão ABA - Transições e rotina',
      description: 'Treino de transição entre atividades usando suporte visual',
      date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      startTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      endTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      duration: 60,
      status: 'COMPLETED' as const,
      activitiesPerformed: 'Rotina visual com timer, transições programadas entre 4 atividades',
      targetSkills: ['Transição', 'Seguir rotina', 'Flexibilidade'],
      methodsUsed: ['Suporte visual', 'Timer', 'Reforçamento diferencial'],
      materialsUsed: ['Quadro de rotina', 'Timer visual', 'Fichas de reforço'],
      performanceRating: 3,
      engagementLevel: 3,
      behaviorNotes: 'Apresentou resistência na 3ª transição, necessitou prompt físico parcial',
      progressNotes: 'Completou 3 de 4 transições sem comportamento disruptivo',
    },
    {
      studentId: student2.id,
      professionalId: therapist.id,
      title: 'Sessão - Habilidades sociais em grupo',
      description: 'Prática de conversação e tomada de perspectiva',
      date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      startTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
      duration: 45,
      status: 'COMPLETED' as const,
      activitiesPerformed: 'Role-play de conversação, leitura de história social, jogo cooperativo',
      targetSkills: ['Conversação', 'Tomada de perspectiva', 'Cooperação'],
      methodsUsed: ['Role-play', 'Histórias sociais', 'Modelação'],
      materialsUsed: ['Cards de conversação', 'Livro de histórias sociais', 'Jogo de tabuleiro'],
      performanceRating: 4,
      engagementLevel: 5,
      behaviorNotes: 'Sofia demonstrou grande entusiasmo no jogo cooperativo',
      progressNotes: 'Manteve 5 turnos de conversa sobre animais marinhos',
    },
  ];

  for (const sessionData of sessions) {
    await prisma.session.create({ data: sessionData });
  }
  console.log('  ✅ Demo sessions created');

  // Create milestones
  await prisma.milestone.createMany({
    data: [
      {
        studentId: student1.id,
        goalId: goal1.id,
        title: 'Primeiras 10 novas palavras',
        category: 'COMMUNICATION',
        achieved: true,
        achievedDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      },
      {
        studentId: student1.id,
        goalId: goal2.id,
        title: 'Aceitar timer visual durante transições',
        category: 'BEHAVIORAL',
        achieved: true,
        achievedDate: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        studentId: student2.id,
        goalId: goal3.id,
        title: 'Manter 3 turnos de conversa',
        category: 'SOCIAL_SKILLS',
        achieved: true,
        achievedDate: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000),
      },
    ],
  });
  console.log('  ✅ Milestones created');

  // Create sample resources
  await prisma.resource.createMany({
    data: [
      {
        createdById: therapist.id,
        title: 'Treino de Mando com Interesses Específicos',
        description: 'Atividade estruturada para treinar mandos utilizando os interesses restritos da criança como motivador natural.',
        content: '## Objetivo\nAumentar a frequência de mandos espontâneos usando interesses da criança.\n\n## Materiais\n- Itens de interesse da criança\n- Cartões PECS (se necessário)\n\n## Procedimento\n1. Organize materiais de interesse fora do alcance\n2. Espere a iniciativa da criança\n3. Modele o mando correto\n4. Reforce imediatamente com acesso ao item\n5. Registre a resposta',
        type: 'ACTIVITY',
        category: 'COMMUNICATION',
        difficultyLevel: 'BEGINNER',
        ageGroups: ['EARLY_CHILDHOOD', 'CHILDREN'],
        autismLevels: ['LEVEL_2', 'LEVEL_3'],
        targetSkills: ['Comunicação expressiva', 'Mando', 'Iniciativa comunicativa'],
        materials: ['Itens motivadores', 'Cartões PECS', 'Folha de registro'],
        duration: 30,
        isPublished: true,
      },
      {
        createdById: speechTherapist.id,
        title: 'Rotina Visual Interativa',
        description: 'Sistema de rotina visual adaptável para estruturar atividades diárias e reduzir ansiedade.',
        content: '## Objetivo\nEstabelecer previsibilidade e reduzir ansiedade através de suporte visual.\n\n## Materiais\n- Quadro de velcro\n- Pictogramas laminados\n- Timer visual\n\n## Procedimento\n1. Monte a rotina com a criança\n2. Revise cada etapa antes de iniciar\n3. Marque cada atividade completada\n4. Use timer para atividades com tempo\n5. Celebre a conclusão da rotina',
        type: 'VISUAL_SUPPORT',
        category: 'DAILY_LIVING',
        difficultyLevel: 'BEGINNER',
        ageGroups: ['EARLY_CHILDHOOD', 'CHILDREN'],
        autismLevels: ['LEVEL_1', 'LEVEL_2', 'LEVEL_3'],
        targetSkills: ['Organização', 'Previsibilidade', 'Independência'],
        materials: ['Quadro de velcro', 'Pictogramas', 'Timer visual'],
        duration: 15,
        isPublished: true,
      },
      {
        createdById: therapist.id,
        title: 'Jogo de Conversação com Cartões',
        description: 'Jogo estruturado para desenvolver habilidades de conversação recíproca com suporte visual.',
        content: '## Objetivo\nDesenvolver habilidades de conversação recíproca.\n\n## Materiais\n- Cartões com temas de conversa\n- Cartões com perguntas\n- Timer\n\n## Procedimento\n1. Escolha um tema de interesse da criança\n2. Use cartões-guia para perguntas\n3. Pratique turnos de conversa\n4. Ofereça feedback positivo\n5. Gradualmente reduza os suportes',
        type: 'ACTIVITY',
        category: 'SOCIAL_SKILLS',
        difficultyLevel: 'INTERMEDIATE',
        ageGroups: ['CHILDREN', 'TEENAGERS'],
        autismLevels: ['LEVEL_1', 'LEVEL_2'],
        targetSkills: ['Conversação', 'Turnos comunicativos', 'Escuta ativa'],
        materials: ['Cartões temáticos', 'Cartões de perguntas', 'Timer'],
        duration: 20,
        isPublished: true,
      },
    ],
  });
  console.log('  ✅ Resources created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Demo accounts:');
  console.log('   Admin:     admin@evoluirtea.com.br / Admin@2024!');
  console.log('   Terapeuta: terapeuta@evoluirtea.com.br / Demo@2024!');
  console.log('   Fono:      fono@evoluirtea.com.br / Demo@2024!');
  console.log('   Educador:  educador@evoluirtea.com.br / Demo@2024!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
