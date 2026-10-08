// The Transaction model is Khumo's. This test swaps it for a stand-in so the income maths can
// be checked without a database (and before the real model exists).
jest.mock('../models/transactionModel', () => ({ find: jest.fn() }), { virtual: true });

const Transaction = require('../models/transactionModel');
const { getIncomeSummary } = require('../controllers/incomeController');

// Imitates Transaction.find(...).populate(...).sort(...).lean() returning these rows.
function queryReturning(rows) {
  const query = {
    populate: jest.fn(() => query),
    sort: jest.fn(() => query),
    lean: jest.fn(() => Promise.resolve(rows)),
  };
  return query;
}

function fakeResponse() {
  const res = {};
  res.json = jest.fn((payload) => {
    res.body = payload;
    return res;
  });
  return res;
}

describe('income summary', () => {
  afterEach(() => jest.clearAllMocks());

  test('adds up only the completed transactions of this freelancer, per gig and per month', async () => {
    Transaction.find.mockReturnValue(
      queryReturning([
        { amount: 6250, gig: { _id: 'g1', title: 'Logo design' }, createdAt: '2026-09-28T10:00:00.000Z' },
        { amount: 6250, gig: { _id: 'g1', title: 'Logo design' }, createdAt: '2026-10-02T09:00:00.000Z' },
        { amount: 850, gig: { _id: 'g2', title: 'CV review' }, createdAt: '2026-10-05T14:30:00.000Z' },
      ]),
    );
    const res = fakeResponse();
    const next = jest.fn();

    await getIncomeSummary({ user: { id: 'f1', role: 'freelancer' } }, res, next);

    expect(Transaction.find).toHaveBeenCalledWith({ freelancer: 'f1', status: 'completed' });
    expect(next).not.toHaveBeenCalled();
    expect(res.body).toEqual({
      success: true,
      data: {
        currency: 'ZAR',
        totalEarned: 13350,
        paidBookings: 3,
        byGig: [
          { gigId: 'g1', title: 'Logo design', total: 12500, count: 2 },
          { gigId: 'g2', title: 'CV review', total: 850, count: 1 },
        ],
        byMonth: [
          { month: '2026-09', total: 6250, count: 1 },
          { month: '2026-10', total: 7100, count: 2 },
        ],
      },
    });
  });

  test('returns zeros and empty lists when there is no income yet', async () => {
    Transaction.find.mockReturnValue(queryReturning([]));
    const res = fakeResponse();

    await getIncomeSummary({ user: { id: 'f2', role: 'freelancer' } }, res, jest.fn());

    expect(res.body.data).toEqual({
      currency: 'ZAR',
      totalEarned: 0,
      paidBookings: 0,
      byGig: [],
      byMonth: [],
    });
  });

  test('passes database errors to the central error handler', async () => {
    const failure = new Error('database unavailable');
    Transaction.find.mockReturnValue({
      populate() {
        return this;
      },
      sort() {
        return this;
      },
      lean: () => Promise.reject(failure),
    });
    const res = fakeResponse();
    const next = jest.fn();

    await getIncomeSummary({ user: { id: 'f1', role: 'freelancer' } }, res, next);

    expect(next).toHaveBeenCalledWith(failure);
    expect(res.json).not.toHaveBeenCalled();
  });
});
