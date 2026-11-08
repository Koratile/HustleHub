const request = require('supertest');
const app = require('../app'); // Import directly, mongoose is globally mocked

describe('authentication rate limiting', () => {
  beforeAll(() => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret-that-is-longer-than-thirty-two-characters';
    process.env.RATE_LIMIT_MAX_REQUESTS = '100';
    process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = '2';
    process.env.AUTH_RATE_LIMIT_WINDOW_MS = '900000';
  });

  test('returns 429 after the configured number of login attempts', async () => {
    const credentials = { email: 'nobody@example.com', password: 'SecurePass!2026' };

    await request(app).post('/api/v1/auth/login').send(credentials).expect(401);
    await request(app).post('/api/v1/auth/login').send(credentials).expect(401);

    const limited = await request(app).post('/api/v1/auth/login').send(credentials).expect(429);
    expect(limited.body).toEqual({
      success: false,
      message: 'Too many authentication attempts, please try again later.',
    });
  });
});