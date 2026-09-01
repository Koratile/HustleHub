const request = require('supertest');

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
      username: 'unknown-user',
      password: 'SecurePass!2026',
    };

    await request(app)
      .post('/api/v1/auth/login')
      .send(credentials)
      .expect(401);

    await request(app)
      .post('/api/v1/auth/login')
      .send(credentials)
      .expect(401);

    const limited = await request(app)
      .post('/api/v1/auth/login')
      .send(credentials)
      .expect(429);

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
