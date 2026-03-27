import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { db } from '../config/database';
import logger from '../config/logger';

export interface AuthRequest extends Request {
  professional?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token de autenticação não fornecido' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret) as {
      id: string;
      email: string;
      role: string;
    };

    const professional = db.professionals.findById(decoded.id);

    if (!professional || !professional.isActive) {
      res.status(401).json({ error: 'Usuário não encontrado ou inativo' });
      return;
    }

    req.professional = {
      id: professional.id,
      email: professional.email,
      role: professional.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expirado' });
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Token inválido' });
      return;
    }
    logger.error('Authentication error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.professional) {
      res.status(401).json({ error: 'Não autenticado' });
      return;
    }

    if (!roles.includes(req.professional.role)) {
      res.status(403).json({ error: 'Acesso não autorizado' });
      return;
    }

    next();
  };
};
