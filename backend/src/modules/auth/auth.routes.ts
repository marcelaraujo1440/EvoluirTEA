import { Router, Response } from 'express';
import { authService } from './auth.service';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
} from './auth.schema';
import logger from '../../config/logger';

const router = Router();

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req: AuthRequest, res: Response) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json({
      message: 'Registro realizado com sucesso',
      data: result,
    });
  } catch (error: any) {
    logger.error('Register error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao registrar' });
  }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req: AuthRequest, res: Response) => {
  try {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const result = await authService.login(req.body, ipAddress, userAgent);
    res.json({
      message: 'Login realizado com sucesso',
      data: result,
    });
  } catch (error: any) {
    logger.error('Login error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao fazer login' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', validate(refreshTokenSchema), async (req: AuthRequest, res: Response) => {
  try {
    const result = await authService.refreshToken(req.body.refreshToken);
    res.json({
      message: 'Token renovado com sucesso',
      data: result,
    });
  } catch (error: any) {
    logger.error('Refresh token error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao renovar token' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await authService.logout(req.professional!.id, req.body.refreshToken);
    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error: any) {
    logger.error('Logout error:', error);
    res.status(500).json({ error: 'Erro ao fazer logout' });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await authService.getProfile(req.professional!.id);
    res.json({ data: profile });
  } catch (error: any) {
    logger.error('Get profile error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao buscar perfil' });
  }
});

// PUT /api/auth/profile
router.put(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  async (req: AuthRequest, res: Response) => {
    try {
      const profile = await authService.updateProfile(req.professional!.id, req.body);
      res.json({
        message: 'Perfil atualizado com sucesso',
        data: profile,
      });
    } catch (error: any) {
      logger.error('Update profile error:', error);
      const status = error.statusCode || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar perfil' });
    }
  }
);

export default router;
