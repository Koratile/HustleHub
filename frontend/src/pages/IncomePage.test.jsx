import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, renderApp, signInAs, users } from '../test/testUtils.jsx';

const summary = {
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
};

describe('income page', () => {
  it('shows the total earned and the earnings per gig', async () => {
    mockApi({
      ...signInAs(users.freelancer),
      'GET /api/v1/income/summary': { status: 200, body: { success: true, data: summary } },
    });
    renderApp('/freelancer/income');

    expect(await screen.findByText('R13 350.00')).toBeInTheDocument();
    const logoRow = screen.getByRole('row', { name: /Logo design/ });
    expect(within(logoRow).getByText('R12 500.00')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Oct 2026/ })).toHaveTextContent('R7 100.00');
  });

  it('explains that there is no income yet instead of showing empty tables', async () => {
    mockApi({
      ...signInAs(users.freelancer),
      'GET /api/v1/income/summary': {
        status: 200,
        body: { success: true, data: { totalEarned: 0, paidBookings: 0, byGig: [], byMonth: [] } },
      },
    });
    renderApp('/freelancer/income');

    expect(await screen.findByText(/No income yet/)).toBeInTheDocument();
    expect(screen.getByText('R0.00')).toBeInTheDocument();
  });

  it('shows the server message if the income cannot be loaded', async () => {
    mockApi({
      ...signInAs(users.freelancer),
      'GET /api/v1/income/summary': {
        status: 500,
        body: { success: false, message: 'An unexpected error occurred.' },
      },
    });
    renderApp('/freelancer/income');

    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred.');
  });
});
