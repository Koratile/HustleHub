// Register, login and logout, tested without a database: the User model and the password
// helpers are replaced by stand-ins, so each test controls exactly what the "database" returns.
jest.mock('../models/userModel', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  updateOne: jest.fn(),
  findById: jest.fn(),
}));
jest.mock('../utils/password', () => ({
  hashPassword: jest.fn(async () => 'hashed-password'),
  verifyPassword: jest.fn(),
}));
jest.mock('../utils/token', () => ({ generateToken: jest.fn(() => 'signed.jwt.token') }));

const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../utils/password');
const { register, login, logout, getMe } = require('../controllers/authController');

function fakeResponse() {
  const res = { statusCode: 200 };
  res.status = jest.fn((code) => {
    res.statusCode = code;
    return res;
  });
  res.json = jest.fn((payload) => {
    res.body = payload;
    return res;
  });
  return res;
}

const safeUser = { id: 'u1', username: 'thandi', email: 'thandi@example.com', role: 'client' };

function userDocument(overrides = {}) {
  return {
    password: 'stored-hash',
    isActive: true,
    save: jest.fn(async () => {}),
    toSafeJSON: () => safeUser,
    ...overrides,
  };
}

describe('register', () => {
  afterEach(() => jest.clearAllMocks());

  test('refuses an email that is already registered (409)', async () => {
    User.findOne.mockReturnValue({ lean: async () => ({ email: 'thandi@example.com', username: 'other' }) });
    const res = fakeResponse();

    await register({ body: { username: 'Thandi', email: 'THANDI@example.com', password: 'x' } }, res, jest.fn());

    expect(res.statusCode).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
    expect(User.create).not.toHaveBeenCalled();
  });

  test('refuses a username that is already taken (409)', async () => {
    User.findOne.mockReturnValue({ lean: async () => ({ email: 'someone@example.com', username: 'thandi' }) });
    const res = fakeResponse();

    await register({ body: { username: 'Thandi', email: 'new@example.com', password: 'x' } }, res, jest.fn());

    expect(res.statusCode).toBe(409);
    expect(res.body.error.code).toBe('USERNAME_TAKEN');
  });

  test('stores a hashed password, never the plain one, and replies 201 without the hash', async () => {
    User.findOne.mockReturnValue({ lean: async () => null });
    User.create.mockResolvedValue(userDocument());
    const res = fakeResponse();

    await register(
      { body: { username: 'Thandi', email: 'thandi@example.com', password: 'Str0ng!Password', role: 'client' } },
      res,
      jest.fn(),
    );

    expect(hashPassword).toHaveBeenCalledWith('Str0ng!Password');
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({ username: 'thandi', email: 'thandi@example.com', password: 'hashed-password', role: 'client' }),
    );
    expect(res.statusCode).toBe(201);
    expect(res.body.data.user).toEqual(safeUser);
    expect(JSON.stringify(res.body)).not.toContain('hashed-password');
  });
});

describe('login', () => {
  afterEach(() => jest.clearAllMocks());

  test('gives the same 401 for an unknown email as for a wrong password', async () => {
    User.findOne.mockReturnValue({ select: async () => null });
    verifyPassword.mockResolvedValue(false);
    const unknown = fakeResponse();
    await login({ body: { email: 'nobody@example.com', password: 'whatever' } }, unknown, jest.fn());

    User.findOne.mockReturnValue({ select: async () => userDocument() });
    verifyPassword.mockResolvedValue(false);
    const wrongPassword = fakeResponse();
    await login({ body: { email: 'thandi@example.com', password: 'wrong' } }, wrongPassword, jest.fn());

    expect(unknown.statusCode).toBe(401);
    expect(wrongPassword.statusCode).toBe(401);
    expect(unknown.body).toEqual(wrongPassword.body);
    // A password check runs even when the email is unknown, so both take about as long
    expect(verifyPassword).toHaveBeenCalledTimes(2);
  });

  test('refuses a deactivated account (403)', async () => {
    User.findOne.mockReturnValue({ select: async () => userDocument({ isActive: false }) });
    verifyPassword.mockResolvedValue(true);
    const res = fakeResponse();

    await login({ body: { email: 'thandi@example.com', password: 'right' } }, res, jest.fn());

    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_DEACTIVATED');
  });

  test('returns a token and the safe user details on success', async () => {
    const user = userDocument();
    User.findOne.mockReturnValue({ select: async () => user });
    verifyPassword.mockResolvedValue(true);
    const res = fakeResponse();

    await login({ body: { email: 'Thandi@Example.com', password: 'right' } }, res, jest.fn());

    expect(User.findOne).toHaveBeenCalledWith({ email: 'thandi@example.com' });
    expect(user.save).toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual({ token: 'signed.jwt.token', user: safeUser });
  });
});

describe('logout and me', () => {
  afterEach(() => jest.clearAllMocks());

  test('logout bumps tokenVersion so every older token stops working', async () => {
    User.updateOne.mockResolvedValue({});
    const res = fakeResponse();

    await logout({ user: { id: 'u1' } }, res, jest.fn());

    expect(User.updateOne).toHaveBeenCalledWith({ _id: 'u1' }, { $inc: { tokenVersion: 1 } });
    expect(res.body.success).toBe(true);
  });

  test('me returns the user that authMiddleware loaded from the database', async () => {
    const res = fakeResponse();

    await getMe({ user: { id: 'u1' }, fullUser: userDocument() }, res, jest.fn());

    expect(res.body).toEqual({ success: true, data: { user: safeUser } });
  });
});
