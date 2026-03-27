import { z } from 'zod';

export const createStudentSchema = z.object({
  body: z.object({
    firstName: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
    lastName: z.string().min(2, 'Sobrenome deve ter no mínimo 2 caracteres'),
    dateOfBirth: z.string().refine((date) => !isNaN(Date.parse(date)), 'Data inválida'),
    autismLevel: z.enum(['LEVEL_1', 'LEVEL_2', 'LEVEL_3']),
    gender: z.string().optional(),
    guardianName: z.string().min(2, 'Nome do responsável é obrigatório'),
    guardianPhone: z.string().min(8, 'Telefone do responsável é obrigatório'),
    guardianEmail: z.string().email('Email inválido').optional(),
    address: z.string().optional(),
    diagnosisDate: z.string().optional(),
    diagnosisDetails: z.string().optional(),
    medications: z.string().optional(),
    allergies: z.string().optional(),
    emergencyContact: z.string().optional(),
    emergencyPhone: z.string().optional(),
    sensoryProfile: z.record(z.unknown()).optional(),
    communicationProfile: z.record(z.unknown()).optional(),
    behavioralProfile: z.record(z.unknown()).optional(),
    strengths: z.array(z.string()).optional(),
    challenges: z.array(z.string()).optional(),
    interests: z.array(z.string()).optional(),
  }),
});

export const updateStudentSchema = z.object({
  body: createStudentSchema.shape.body.partial(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listStudentsSchema = z.object({
  query: z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('20'),
    search: z.string().optional(),
    ageGroup: z.enum(['EARLY_CHILDHOOD', 'CHILDREN', 'TEENAGERS']).optional(),
    autismLevel: z.enum(['LEVEL_1', 'LEVEL_2', 'LEVEL_3']).optional(),
    isActive: z.string().optional(),
  }),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>['body'];
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>['body'];
