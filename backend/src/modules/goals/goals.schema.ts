import { z } from 'zod';

export const createGoalSchema = z.object({
  body: z.object({
    studentId: z.string().uuid(),
    title: z.string().min(3, 'Título deve ter no mínimo 3 caracteres'),
    description: z.string().optional(),
    category: z.enum([
      'COGNITIVE',
      'COMMUNICATION',
      'SOCIAL_SKILLS',
      'SENSORY_REGULATION',
      'MOTOR_SKILLS',
      'DAILY_LIVING',
      'ACADEMIC',
      'BEHAVIORAL',
    ]),
    timeframe: z.enum(['SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM']),
    targetDate: z.string().optional(),
    targetValue: z.number().optional(),
    unit: z.string().optional(),
    successCriteria: z.string().optional(),
    baselineData: z.string().optional(),
  }),
});

export const updateGoalSchema = z.object({
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().optional(),
    status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'ACHIEVED', 'ON_HOLD', 'DISCONTINUED']).optional(),
    currentProgress: z.number().min(0).max(100).optional(),
    targetDate: z.string().optional(),
    targetValue: z.number().optional(),
    currentValue: z.number().optional(),
    unit: z.string().optional(),
    successCriteria: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createMilestoneSchema = z.object({
  body: z.object({
    studentId: z.string().uuid(),
    goalId: z.string().uuid().optional(),
    title: z.string().min(3),
    description: z.string().optional(),
    category: z.enum([
      'COGNITIVE',
      'COMMUNICATION',
      'SOCIAL_SKILLS',
      'SENSORY_REGULATION',
      'MOTOR_SKILLS',
      'DAILY_LIVING',
      'ACADEMIC',
      'BEHAVIORAL',
    ]),
    expectedDate: z.string().optional(),
  }),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>['body'];
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>['body'];
