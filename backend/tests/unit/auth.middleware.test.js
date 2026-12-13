import { jest } from '@jest/globals';
import { signToken } from '../../src/utils/jwt.js';

const { authenticate, authorizeAdmin } = await import(
  '../../src/middleware/auth.middleware.js'
);

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Auth Middleware', () => {
  describe('authenticate', () => {
    it('should call next with UnauthorizedError when Authorization header is missing', () => {
      const req = { headers: {} };
      const res = createMockRes();
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('should call next with UnauthorizedError when token is invalid', () => {
      const req = { headers: { authorization: 'Bearer invalid.token.here' } };
      const res = createMockRes();
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('should attach user payload to req.user and call next() for valid token', () => {
      const token = signToken({ userId: 'u1', email: 'a@b.com', role: 'USER' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = createMockRes();
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toMatchObject({
        userId: 'u1',
        email: 'a@b.com',
        role: 'USER',
      });
    });
  });

  describe('authorizeAdmin', () => {
    it('should call next with ForbiddenError when user is not ADMIN', () => {
      const req = { user: { userId: 'u1', role: 'USER' } };
      const res = createMockRes();
      const next = jest.fn();

      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(next.mock.calls[0][0].statusCode).toBe(403);
    });

    it('should call next() when user is ADMIN', () => {
      const req = { user: { userId: 'a1', role: 'ADMIN' } };
      const res = createMockRes();
      const next = jest.fn();

      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });
});
