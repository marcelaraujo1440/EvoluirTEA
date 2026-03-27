// ============================================================
// Core Types for EvoluirTEA
// ============================================================

export type Role = 'ADMIN' | 'COORDINATOR' | 'THERAPIST' | 'EDUCATOR';

export type Specialization =
  | 'ABA'
  | 'OCCUPATIONAL_THERAPY'
  | 'SPEECH_THERAPY'
  | 'PSYCHOLOGY'
  | 'EDUCATION'
  | 'PEDAGOGY'
  | 'OTHER';

export type AutismLevel = 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'NOT_SPECIFIED';
export type AgeGroup = 'EARLY_CHILDHOOD' | 'CHILDREN' | 'TEENAGERS';
export type GoalStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'ACHIEVED' | 'ON_HOLD' | 'DISCONTINUED' | 'COMPLETED' | 'PAUSED' | 'CANCELLED';
export type GoalTimeframe = 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM';
export type SessionStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type ResourceCategory =
  | 'COGNITIVE'
  | 'COMMUNICATION'
  | 'SOCIAL_SKILLS'
  | 'SENSORY_REGULATION'
  | 'MOTOR_SKILLS'
  | 'DAILY_LIVING'
  | 'ACADEMIC'
  | 'BEHAVIORAL';

export interface Professional {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  specialization: Specialization;
  licenseNumber?: string;
  phone?: string;
  avatarUrl?: string;
  organization?: string;
  bio?: string;
  is2FAEnabled: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    sessions: number;
    goals: number;
    studentAssignments: number;
  };
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ageGroup: AgeGroup;
  autismLevel: AutismLevel;
  gender?: string;
  photoUrl?: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  address?: string;
  enrollmentDate: string;
  isActive: boolean;
  diagnosisDate?: string;
  diagnosisDetails?: string;
  medications?: string;
  allergies?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  sensoryProfile?: Record<string, unknown>;
  communicationProfile?: Record<string, unknown>;
  behavioralProfile?: Record<string, unknown>;
  strengths: string[];
  challenges: string[];
  interests: string[];
  createdAt: string;
  updatedAt: string;
  professionals?: {
    professional: {
      id: string;
      firstName: string;
      lastName: string;
      specialization: Specialization;
    };
    isPrimary: boolean;
  }[];
  characteristics?: string;
  preferences?: string;
  notes?: string;
  _count?: {
    sessions: number;
    goals: number;
    milestones?: number;
    notes?: number;
    reports?: number;
  };
}

export interface Session {
  id: string;
  studentId: string;
  professionalId: string;
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  status: SessionStatus;
  location?: string;
  activitiesPerformed?: string;
  targetSkills: string[];
  methodsUsed: string[];
  materialsUsed: string[];
  performanceRating?: number;
  engagementLevel?: number;
  behaviorNotes?: string;
  progressNotes?: string;
  challenges?: string;
  observations?: string;
  aiSummary?: string;
  student?: {
    id: string;
    firstName: string;
    lastName: string;
    autismLevel?: AutismLevel;
    ageGroup?: AgeGroup;
  };
  professional?: {
    id: string;
    firstName: string;
    lastName: string;
    specialization: Specialization;
  };
  goals?: SessionGoal[];
  attachments?: SessionAttachment[];
  type?: string;
  activities?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionGoal {
  id: string;
  goalId: string;
  progress?: number;
  notes?: string;
  goal: {
    id: string;
    title: string;
  };
}

export interface SessionAttachment {
  id: string;
  fileUrl: string;
  fileType: string;
  fileName: string;
  fileSize: number;
}

export interface Goal {
  id: string;
  studentId: string;
  professionalId: string;
  title: string;
  description?: string;
  category: ResourceCategory;
  status: GoalStatus;
  timeframe: GoalTimeframe;
  targetDate?: string;
  startDate: string;
  completedDate?: string;
  currentProgress: number;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  successCriteria?: string;
  baselineData?: string;
  student?: {
    id: string;
    firstName: string;
    lastName: string;
    autismLevel?: AutismLevel;
  };
  milestones?: Milestone[];
  sessionGoals?: {
    session: { id: string; title: string; date: string };
    progress?: number;
  }[];
  _count?: {
    sessionGoals: number;
    milestones: number;
  };
}

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  category: ResourceCategory;
  achieved: boolean;
  achievedDate?: string;
  expectedDate?: string;
  evidence?: string;
  isCompleted?: boolean;
}

export interface DashboardData {
  overview: {
    totalStudents: number;
    activeStudents: number;
    totalSessions: number;
    sessionsThisMonth: number;
    unreadNotifications: number;
  };
  goals: {
    notStarted: number;
    inProgress: number;
    achieved: number;
    onHold: number;
    discontinued: number;
  };
  recentSessions: Session[];
  upcomingSessions: Session[];
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  pagination?: Pagination;
  disclaimer?: string;
}

// Display helpers
export const AUTISM_LEVEL_LABELS: Record<string, string> = {
  LEVEL_1: 'Nível 1',
  LEVEL_2: 'Nível 2',
  LEVEL_3: 'Nível 3',
  NOT_SPECIFIED: 'Não especificado',
};

export const AGE_GROUP_LABELS: Record<string, string> = {
  EARLY_CHILDHOOD: 'Primeira Infância (0-6)',
  CHILDREN: 'Crianças (7-12)',
  TEENAGERS: 'Adolescentes (13-17)',
  TODDLER: '0–3 anos',
  CHILD_4_7: '4–7 anos',
  CHILD_8_12: '8–12 anos',
  TEEN: '13–17 anos',
  ADULT: '18+ anos',
};

export const SPECIALIZATION_LABELS: Record<string, string> = {
  ABA: 'Terapia ABA',
  OCCUPATIONAL_THERAPY: 'Terapia Ocupacional',
  SPEECH_THERAPY: 'Fonoaudiologia',
  PSYCHOLOGY: 'Psicologia',
  EDUCATION: 'Educação',
  PEDAGOGY: 'Pedagogia',
  OTHER: 'Outro',
};

export const GOAL_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: 'Não Iniciada',
  IN_PROGRESS: 'Em Progresso',
  ACHIEVED: 'Alcançada',
  ON_HOLD: 'Em Pausa',
  DISCONTINUED: 'Descontinuada',
  COMPLETED: 'Concluída',
  PAUSED: 'Pausada',
  CANCELLED: 'Cancelada',
};

export const SESSION_STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'Agendada',
  IN_PROGRESS: 'Em Andamento',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
};

export const CATEGORY_LABELS: Record<string, string> = {
  COGNITIVE: 'Cognitivo',
  COMMUNICATION: 'Comunicação',
  SOCIAL_SKILLS: 'Habilidades Sociais',
  SENSORY_REGULATION: 'Regulação Sensorial',
  MOTOR_SKILLS: 'Habilidades Motoras',
  DAILY_LIVING: 'Vida Diária',
  ACADEMIC: 'Acadêmico',
  BEHAVIORAL: 'Comportamental',
};
