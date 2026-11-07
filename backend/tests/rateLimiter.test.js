const request = require('supertest');

// Login looks the user up in MongoDB. The User model is swapped for a stand-in so the test needs
// no database: nobody has this email, so every attempt is a normal 401 until the limit kicks in.
jest.mock('../models/userModel', () => ({
  findOne: jest.fn(() => ({ select: jest.fn().mockResolvedValue(null) })),
}));

// Mock the LoginAttempt model so the test doesn't try to hit the database for lockout checks
jest.mock('../models/loginAttemptModel', () => ({
  findOne: jest.fn().mockResolvedValue(null),
  findOneAndUpdate: jest.fn().mockResolvedValue({ attempts: 1 }),
  deleteOne: jest.fn().mockResolvedValue({}),
}));

describe('authentication rate limiting', () => {
  let app;

  beforeAll(() => {
    // Use a small limit so the test proves the auth limiter is wired without
    // sending 21 requests. The production/default value remains 20.
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret-that-is-longer-than-thirty-two-characters';
    process.env.RATE_LIMIT_MAX_REQUESTS = '100';
    process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = '2';
    process.env.AUTH_RATE_LIMIT_WINDOW_MS = '900000';

    jest.resetModules();
    app = require('../app');
  });

  afterAll(() => {
    delete process.env.RATE_LIMIT_MAX_REQUESTS;
    delete process.env.AUTH_RATE_LIMIT_MAX_REQUESTS;
    delete process.env.AUTH_RATE_LIMIT_WINDOW_MS;
  });

  test('returns 429 after the configured number of login attempts', async () => {
    const credentials = {
      email: 'nobody@example.com',
      password: 'SecurePass!2026',
    };

    // 1st attempt
    await request(app).post('/api/v1/auth/login').send(credentials).expect(401);

    // 2nd attempt
    await request(app).post('/api/v1/auth/login').send(credentials).expect(401);

    // 3rd attempt should hit the rate limiter (limit is set to 2)
    const limited = await request(app).post('/api/v1/auth/login').send(credentials).expect(429);

    expect(limited.body).toEqual({
      success: false,
      message: 'Too many authentication attempts, please try again later.',
    });
  });

  test('does not apply the auth limit to unrelated API endpoints', async () => {
    await request(app).get('/api/health').expect(200);
    await request(app).get('/api/health').expect(200);
    await request(app).get('/api/health').expect(200);
  });
});