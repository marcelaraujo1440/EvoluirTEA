import { z } from 'zod';

export const createSessionSchema = z.object({
  body: z.object({
    studentId: z.string().uuid(),
    title: z.string().min(3, 'Título deve ter no mínimo 3 caracteres'),
    description: z.string().optional(),
    date: z.string().refine((d) => !isNaN(Date.parse(d)), 'Data inválida'),
    startTime: z.string().refine((d) => !isNaN(Date.parse(d)), 'Horário inválido'),
    endTime: z.string().optional(),
    duration: z.number().optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    location: z.string().optional(),
    activitiesPerformed: z.string().optional(),
    targetSkills: z.array(z.string()).optional(),
    methodsUsed: z.array(z.string()).optional(),
    materialsUsed: z.array(z.string()).optional(),
    performanceRating: z.number().min(1).max(5).optional(),
    engagementLevel: z.number().min(1).max(5).optional(),
    behaviorNotes: z.string().optional(),
    progressNotes: z.string().optional(),
    challenges: z.string().optional(),
    observations: z.string().optional(),
    goalProgress: z.array(z.object({
      goalId: z.string().uuid(),
      progress: z.number().min(0).max(100),
      notes: z.string().optional(),
    })).optional(),
  }),
});

export const updateSessionSchema = z.object({
  body: createSessionSchema.shape.body.partial(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listSessionsSchema = z.object({
  query: z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('20'),
    studentId: z.string().optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>['body'];
