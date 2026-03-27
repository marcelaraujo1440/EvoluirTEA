import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Email inválido'),
    password: z
      .string()
      .min(8, 'Senha deve ter no mínimo 8 caracteres')
      .regex(/[A-Z]/, 'Senha deve conter ao menos uma letra maiúscula')
      .regex(/[a-z]/, 'Senha deve conter ao menos uma letra minúscula')
      .regex(/[0-9]/, 'Senha deve conter ao menos um número')
      .regex(/[^A-Za-z0-9]/, 'Senha deve conter ao menos um caractere especial'),
    firstName: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
    lastName: z.string().min(2, 'Sobrenome deve ter no mínimo 2 caracteres'),
    specialization: z.enum([
      'ABA',
      'OCCUPATIONAL_THERAPY',
      'SPEECH_THERAPY',
      'PSYCHOLOGY',
      'EDUCATION',
      'PEDAGOGY',
      'OTHER',
    ]),
    licenseNumber: z.string().optional(),
    phone: z.string().optional(),
    organization: z.string().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'Senha é obrigatória'),
    totpCode: z.string().optional(),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token é obrigatório'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).optional(),
    lastName: z.string().min(2).optional(),
    phone: z.string().optional(),
    organization: z.string().optional(),
    bio: z.string().optional(),
    specialization: z
      .enum([
        'ABA',
        'OCCUPATIONAL_THERAPY',
        'SPEECH_THERAPY',
        'PSYCHOLOGY',
        'EDUCATION',
        'PEDAGOGY',
        'OTHER',
      ])
      .optional(),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
