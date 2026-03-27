import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// ============================================================
// JSON File-based Database for EvoluirTEA
// ============================================================

const DATA_DIR = path.join(__dirname, '..', '..', 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface Collection<T> {
  items: T[];
}

function getFilePath(collection: string): string {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection<T>(collection: string): T[] {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({ items: [] }, null, 2));
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data: Collection<T> = JSON.parse(raw);
    return data.items || [];
  } catch {
    return [];
  }
}

function writeCollection<T>(collection: string, items: T[]): void {
  const filePath = getFilePath(collection);
  fs.writeFileSync(filePath, JSON.stringify({ items }, null, 2));
}

// Generic CRUD helper
export class FileDB<T extends { id: string }> {
  constructor(private collection: string) {}

  findAll(): T[] {
    return readCollection<T>(this.collection);
  }

  findById(id: string): T | undefined {
    return this.findAll().find((item) => item.id === id);
  }

  findFirst(predicate: (item: T) => boolean): T | undefined {
    return this.findAll().find(predicate);
  }

  findMany(predicate?: (item: T) => boolean): T[] {
    if (!predicate) return this.findAll();
    return this.findAll().filter(predicate);
  }

  count(predicate?: (item: T) => boolean): number {
    if (!predicate) return this.findAll().length;
    return this.findMany(predicate).length;
  }

  create(data: Omit<T, 'id'> & { id?: string }): T {
    const items = this.findAll();
    const newItem = {
      id: uuidv4(),
      ...data,
    } as T;
    items.push(newItem);
    writeCollection(this.collection, items);
    return newItem;
  }

  update(id: string, data: Partial<T>): T | undefined {
    const items = this.findAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    items[index] = { ...items[index], ...data };
    writeCollection(this.collection, items);
    return items[index];
  }

  delete(id: string): boolean {
    const items = this.findAll();
    const filtered = items.filter((item) => item.id !== id);
    if (filtered.length === items.length) return false;
    writeCollection(this.collection, filtered);
    return true;
  }

  deleteMany(predicate: (item: T) => boolean): number {
    const items = this.findAll();
    const remaining = items.filter((item) => !predicate(item));
    const deletedCount = items.length - remaining.length;
    writeCollection(this.collection, remaining);
    return deletedCount;
  }
}

// ============================================================
// Type Definitions (mirrors Prisma schema)
// ============================================================

export interface Professional {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: string;
  specialization: string;
  licenseNumber?: string;
  phone?: string;
  avatarUrl?: string;
  organization?: string;
  bio?: string;
  isActive: boolean;
  is2FAEnabled: boolean;
  twoFactorSecret?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RefreshToken {
  id: string;
  token: string;
  professionalId: string;
  expiresAt: string;
  createdAt: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ageGroup: string;
  autismLevel: string;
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
  characteristics?: string;
  preferences?: string;
  notes?: string;
  sensoryProfile?: any;
  communicationProfile?: any;
  behavioralProfile?: any;
  strengths: string[];
  challenges: string[];
  interests: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfessional {
  id: string;
  studentId: string;
  professionalId: string;
  isPrimary: boolean;
  assignedAt: string;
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
  status: string;
  location?: string;
  type?: string;
  activitiesPerformed?: string;
  activities?: string;
  targetSkills: string[];
  methodsUsed: string[];
  materialsUsed: string[];
  performanceRating?: number;
  engagementLevel?: number;
  behaviorNotes?: string;
  progressNotes?: string;
  mood?: string;
  engagement?: string;
  behaviors?: string;
  observations?: string;
  challenges?: string;
  aiSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionGoal {
  id: string;
  sessionId: string;
  goalId: string;
  progress?: number;
  notes?: string;
}

export interface Goal {
  id: string;
  studentId: string;
  professionalId: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  timeframe: string;
  targetDate?: string;
  startDate: string;
  completedDate?: string;
  currentProgress: number;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  successCriteria?: string;
  baselineData?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  studentId: string;
  goalId?: string;
  title: string;
  description?: string;
  category: string;
  achieved: boolean;
  isCompleted?: boolean;
  achievedDate?: string;
  expectedDate?: string;
  evidence?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  studentId: string;
  professionalId: string;
  title: string;
  type: string;
  period?: string;
  periodStart?: string;
  periodEnd?: string;
  content?: string;
  aiAnalysis?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  professionalId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  professionalId?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface Resource {
  id: string;
  createdById: string;
  title: string;
  description: string;
  content: string;
  type: string;
  category: string;
  difficultyLevel: string;
  ageGroups: string[];
  autismLevels: string[];
  targetSkills: string[];
  materials: string[];
  duration?: number;
  instructions?: string;
  imageUrl?: string;
  attachments: string[];
  aiGenerated: boolean;
  aiTags: string[];
  isPublished: boolean;
  isTemplate: boolean;
  averageRating: number;
  totalRatings: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// Collection Instances
// ============================================================

export const db = {
  professionals: new FileDB<Professional>('professionals'),
  refreshTokens: new FileDB<RefreshToken>('refresh_tokens'),
  students: new FileDB<Student>('students'),
  studentProfessionals: new FileDB<StudentProfessional>('student_professionals'),
  sessions: new FileDB<Session>('sessions'),
  sessionGoals: new FileDB<SessionGoal>('session_goals'),
  goals: new FileDB<Goal>('goals'),
  milestones: new FileDB<Milestone>('milestones'),
  reports: new FileDB<Report>('reports'),
  notifications: new FileDB<Notification>('notifications'),
  auditLogs: new FileDB<AuditLogEntry>('audit_logs'),
  resources: new FileDB<Resource>('resources'),
};
