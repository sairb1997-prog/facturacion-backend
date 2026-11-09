import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsersService } from './users.service.js';
import type { UsersRepository } from './users.repository.js';
import type { User } from './user.model.js';

describe('UsersService', () => {
  let repository: {
    findById: ReturnType<typeof vi.fn>;
    findByEmail: ReturnType<typeof vi.fn>;
  };
  let service: UsersService;

  const demoUser: User = {
    id: 'd75f1a57-1605-4b13-8ce4-95a5f9c74ffe',
    name: 'Admin',
    email: 'admin@factupro.com',
    role: 'admin',
  };

  beforeEach(() => {
    repository = { findById: vi.fn(), findByEmail: vi.fn() };
    service = new UsersService(repository as unknown as UsersRepository);
  });

  it('findById devuelve el usuario cuando existe', async () => {
    repository.findById.mockResolvedValue(demoUser);
    await expect(service.findById(demoUser.id)).resolves.toEqual(demoUser);
  });

  it('findById lanza NotFoundException cuando el usuario no existe', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.findById(demoUser.id)).rejects.toMatchObject({
      status: 404,
    });
  });

  it('findByEmail devuelve null cuando no hay usuario con ese correo', async () => {
    repository.findByEmail.mockResolvedValue(null);
    await expect(service.findByEmail('nadie@factupro.com')).resolves.toBeNull();
  });
});
