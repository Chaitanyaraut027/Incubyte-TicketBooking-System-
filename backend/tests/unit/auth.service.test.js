import { jest } from '@jest/globals';

const mockUserRepo = {
  findByEmail: jest.fn(),
  create: jest.fn(),
};

jest.unstable_mockModule('../../src/repositories/user.repository.js', () => ({
  userRepository: mockUserRepo,
}));

const { authService } = await import('../../src/services/auth.service.js');

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should hash password, create user, and return user without password + JWT token', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockUserRepo.create.mockImplementation(async (data) => ({
        id: 'user-1',
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role || 'USER',
        createdAt: new Date(),
      }));

      const result = await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(mockUserRepo.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(mockUserRepo.create).toHaveBeenCalledTimes(1);
      const createdArg = mockUserRepo.create.mock.calls[0][0];
      expect(createdArg.password).not.toBe('Password123!');
      expect(result.user.password).toBeUndefined();
      expect(result.user.email).toBe('alice@example.com');
      expect(result.token).toEqual(expect.any(String));
    });

    it('should throw ConflictError when registering with duplicate email', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'alice@example.com',
      });

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'Password123!',
        })
      ).rejects.toThrow('Email already registered');
    });
  });

  describe('login', () => {
    it('should throw UnauthorizedError for non-existent email', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'nobody@example.com',
          password: 'Password123!',
        })
      ).rejects.toThrow('Invalid email or password');
    });

    it('should throw UnauthorizedError for wrong password', async () => {
      const bcrypt = (await import('bcrypt')).default;
      const hashedPassword = await bcrypt.hash('CorrectPass123!', 10);
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        password: hashedPassword,
        role: 'USER',
      });

      await expect(
        authService.login({
          email: 'alice@example.com',
          password: 'WrongPassword!',
        })
      ).rejects.toThrow('Invalid email or password');
    });

    it('should return user without password and JWT token for valid credentials', async () => {
      const bcrypt = (await import('bcrypt')).default;
      const hashedPassword = await bcrypt.hash('CorrectPass123!', 10);
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        password: hashedPassword,
        role: 'USER',
      });

      const result = await authService.login({
        email: 'alice@example.com',
        password: 'CorrectPass123!',
      });

      expect(result.user.password).toBeUndefined();
      expect(result.user.email).toBe('alice@example.com');
      expect(result.token).toEqual(expect.any(String));
    });
  });
});
