const Transaction = require('../models/transactionModel');

// GET /api/v1/income/summary (freelancers only)
//
// Income is worked out from the freelancer's completed transactions every time it is asked
// for, instead of being stored as a running total. That way it can never drift away from the
// payments that were actually recorded. Part 3's tax estimate is calculated from these figures.
exports.getIncomeSummary = async (req, res, next) => {
  try {
    // Always filter by the id inside the token, never by an id sent in the request, so a
    // freelancer can only ever see their own income.
    const transactions = await Transaction.find({ freelancer: req.user.id, status: 'completed' })
      .populate('gig', 'title')
      .sort({ createdAt: 1 })
      .lean();

    const gigs = new Map();
    const months = new Map();
    let totalEarned = 0;

    for (const transaction of transactions) {
      const amount = Number(transaction.amount) || 0;
      totalEarned += amount;

      // Group by gig. A gig that was soft-deleted still has its title.
      const gigId = String(transaction.gig?._id ?? transaction.gig ?? 'unknown');
      const gigRow = gigs.get(gigId) ?? {
        gigId,
        title: transaction.gig?.title ?? 'Removed gig',
        total: 0,
        count: 0,
      };
      gigRow.total += amount;
      gigRow.count += 1;
      gigs.set(gigId, gigRow);

      // Group by month as YYYY-MM (in UTC), e.g. 2026-10
      const created = new Date(transaction.createdAt);
      const month = Number.isNaN(created.getTime()) ? 'unknown' : created.toISOString().slice(0, 7);
      const monthRow = months.get(month) ?? { month, total: 0, count: 0 };
      monthRow.total += amount;
      monthRow.count += 1;
      months.set(month, monthRow);
    }

    return res.json({
      success: true,
      data: {
        currency: 'ZAR',
        totalEarned,
        paidBookings: transactions.length,
        byGig: [...gigs.values()].sort((a, b) => b.total - a.total),
        byMonth: [...months.values()],
      },
    });
  } catch (error) {
    return next(error);
  }
};
