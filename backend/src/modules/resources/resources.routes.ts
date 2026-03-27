import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { db } from '../../config/database';

const router = Router();

// Seed default resources if collection is empty
function seedResources() {
  const existing = db.resources.findAll();
  if (existing.length > 0) return;

  const defaults = [
    {
      createdById: 'system',
      title: 'Quadro de Rotina Visual',
      description: 'Material visual para organizar a rotina diária com pictogramas e imagens. Ideal para crianças que se beneficiam de previsibilidade.',
      content: 'Use imagens ou pictogramas para representar cada atividade do dia. Cole no quadro na ordem cronológica.',
      type: 'ACTIVITY',
      category: 'DAILY_LIVING',
      difficultyLevel: 'BEGINNER',
      ageGroups: ['3-6', '6-9'],
      autismLevels: ['1', '2', '3'],
      targetSkills: ['organização', 'autonomia', 'rotina'],
      materials: ['quadro magnético', 'pictogramas impressos', 'velcro'],
      duration: 30,
      instructions: 'Monte o quadro junto com a criança todas as manhãs. Permita que ela mova as fichas ao completar cada atividade.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['rotina', 'visual', 'organização'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.8,
      totalRatings: 12,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Jogo de Expressões Faciais',
      description: 'Atividade lúdica para reconhecimento de emoções através de cartões com expressões faciais.',
      content: 'Conjunto de cartões com expressões faciais para identificação e nomeação de emoções.',
      type: 'GAME',
      category: 'SOCIAL_SKILLS',
      difficultyLevel: 'BEGINNER',
      ageGroups: ['3-6', '6-9', '9-12'],
      autismLevels: ['1', '2'],
      targetSkills: ['reconhecimento emocional', 'empatia', 'comunicação social'],
      materials: ['cartões impressos', 'espelho'],
      duration: 20,
      instructions: 'Mostre um cartão por vez e peça para a criança nomear a emoção. Use o espelho para praticar imitando a expressão.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['emoções', 'social', 'comunicação'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.5,
      totalRatings: 8,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Caixa Sensorial Tátil',
      description: 'Kit de exploração sensorial com diferentes texturas para estimulação tátil controlada.',
      content: 'Caixa contendo materiais de diferentes texturas para exploração sensorial guiada.',
      type: 'MATERIAL',
      category: 'SENSORY',
      difficultyLevel: 'BEGINNER',
      ageGroups: ['3-6', '6-9'],
      autismLevels: ['1', '2', '3'],
      targetSkills: ['processamento sensorial', 'tolerância tátil', 'exploração'],
      materials: ['caixa grande', 'areia cinética', 'algodão', 'lixa', 'tecido macio', 'grãos'],
      duration: 15,
      instructions: 'Apresente um material por vez. Observe a reação da criança e respeite seus limites sensoriais.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['sensorial', 'tátil', 'exploração'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.7,
      totalRatings: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Pranchas de Comunicação PECS',
      description: 'Sistema de comunicação por troca de figuras (PECS) para crianças com dificuldades na fala.',
      content: 'Pranchas organizadas por categorias: alimentos, brinquedos, ações, sentimentos, lugares.',
      type: 'MATERIAL',
      category: 'COMMUNICATION',
      difficultyLevel: 'INTERMEDIATE',
      ageGroups: ['3-6', '6-9', '9-12'],
      autismLevels: ['2', '3'],
      targetSkills: ['comunicação alternativa', 'pedidos', 'nomeação', 'frases'],
      materials: ['pranchas impressas', 'velcro', 'plastificadora'],
      duration: 0,
      instructions: 'Comece com a fase I (troca simples) e progrida conforme a criança dominar cada etapa.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['PECS', 'comunicação alternativa', 'linguagem'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.9,
      totalRatings: 20,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Circuito Motor Adaptado',
      description: 'Sequência de atividades motoras adaptadas para desenvolver coordenação e planejamento motor.',
      content: 'Circuito com estações de equilíbrio, salto, rastejamento e manipulação de objetos.',
      type: 'ACTIVITY',
      category: 'MOTOR',
      difficultyLevel: 'INTERMEDIATE',
      ageGroups: ['3-6', '6-9'],
      autismLevels: ['1', '2'],
      targetSkills: ['coordenação motora', 'equilíbrio', 'planejamento motor', 'propriocepção'],
      materials: ['cones', 'bambolê', 'corda', 'bola', 'colchonete'],
      duration: 25,
      instructions: 'Monte as estações com espaço suficiente entre elas. Demonstre cada atividade antes de pedir que a criança execute.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['motor', 'coordenação', 'circuito'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.6,
      totalRatings: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Jogo de Pareamento Cognitivo',
      description: 'Atividade de pareamento de cores, formas e tamanhos para desenvolvimento cognitivo.',
      content: 'Cartões com diferentes atributos visuais para exercícios de classificação e pareamento.',
      type: 'GAME',
      category: 'COGNITIVE',
      difficultyLevel: 'BEGINNER',
      ageGroups: ['3-6'],
      autismLevels: ['1', '2', '3'],
      targetSkills: ['classificação', 'discriminação visual', 'atenção', 'memória'],
      materials: ['cartões coloridos', 'formas geométricas em EVA'],
      duration: 15,
      instructions: 'Comece com pareamento idêntico e progrida para categorias mais complexas (cor, forma, função).',
      attachments: [],
      aiGenerated: false,
      aiTags: ['cognitivo', 'pareamento', 'classificação'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.4,
      totalRatings: 6,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Histórias Sociais Personalizadas',
      description: 'Modelo de histórias sociais para ensinar comportamentos e expectativas em diferentes situações.',
      content: 'Templates de histórias sociais cobrindo: ida ao médico, escola, supermercado, festas.',
      type: 'TEMPLATE',
      category: 'BEHAVIOR',
      difficultyLevel: 'INTERMEDIATE',
      ageGroups: ['3-6', '6-9', '9-12'],
      autismLevels: ['1', '2'],
      targetSkills: ['compreensão social', 'comportamento adaptativo', 'antecipação'],
      materials: ['papel', 'impressora', 'imagens'],
      duration: 10,
      instructions: 'Leia a história com a criança antes da situação social. Use linguagem positiva e imagens claras.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['comportamento', 'história social', 'antecipação'],
      isPublished: true,
      isTemplate: true,
      averageRating: 4.7,
      totalRatings: 18,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      createdById: 'system',
      title: 'Atividades de Pré-Alfabetização',
      description: 'Conjunto de atividades lúdicas para introdução às letras e sons, adaptadas para crianças no espectro.',
      content: 'Atividades com letras em lixa, massa de modelar, e jogos fonológicos simplificados.',
      type: 'ACTIVITY',
      category: 'ACADEMIC',
      difficultyLevel: 'INTERMEDIATE',
      ageGroups: ['6-9', '9-12'],
      autismLevels: ['1', '2'],
      targetSkills: ['reconhecimento de letras', 'consciência fonológica', 'escrita inicial'],
      materials: ['letras em lixa', 'massa de modelar', 'cartões de letras', 'quadro branco'],
      duration: 20,
      instructions: 'Use abordagem multissensorial. Comece com o nome da criança e letras de interesse especial.',
      attachments: [],
      aiGenerated: false,
      aiTags: ['acadêmico', 'alfabetização', 'letras'],
      isPublished: true,
      isTemplate: false,
      averageRating: 4.3,
      totalRatings: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  for (const resource of defaults) {
    db.resources.create(resource as any);
  }
}

// Seed on module load
seedResources();

// GET /api/resources - List resources
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { search, category, type, ageGroup, difficulty } = req.query;

    let resources = db.resources.findMany((r) => r.isPublished);

    if (category && typeof category === 'string') {
      resources = resources.filter((r) => r.category === category);
    }

    if (type && typeof type === 'string') {
      resources = resources.filter((r) => r.type === type);
    }

    if (ageGroup && typeof ageGroup === 'string') {
      resources = resources.filter((r) => r.ageGroups.includes(ageGroup));
    }

    if (difficulty && typeof difficulty === 'string') {
      resources = resources.filter((r) => r.difficultyLevel === difficulty);
    }

    if (search && typeof search === 'string') {
      const term = search.toLowerCase();
      resources = resources.filter(
        (r) =>
          r.title.toLowerCase().includes(term) ||
          r.description.toLowerCase().includes(term) ||
          r.aiTags.some((tag) => tag.toLowerCase().includes(term))
      );
    }

    // Sort by rating desc
    resources.sort((a, b) => b.averageRating - a.averageRating);

    res.json({
      data: resources.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        type: r.type,
        ageGroup: r.ageGroups.join(', '),
        difficulty: r.difficultyLevel,
        url: r.imageUrl || undefined,
        content: r.content,
        averageRating: r.averageRating,
        totalRatings: r.totalRatings,
      })),
      total: resources.length,
    });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ error: 'Erro ao buscar recursos' });
  }
});

// GET /api/resources/:id - Get single resource
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const resource = db.resources.findById(id);
    if (!resource) {
      res.status(404).json({ error: 'Recurso não encontrado' });
      return;
    }
    res.json({ data: resource });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar recurso' });
  }
});

export default router;
