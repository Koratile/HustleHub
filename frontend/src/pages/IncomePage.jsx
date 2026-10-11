import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import { formatMonth, formatRand } from '../utils/format.js';

// Freelancer income: the total earned, then the same money broken down per gig and per month.
// The figures come from GET /api/v1/income/summary, which only adds up this freelancer's
// completed transactions. Part 3 builds the tax dashboard on top of this page.
export default function IncomePage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true; // ignore a late reply if the user has already left the page
    api
      .get('/income/summary')
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <h1>My income</h1>
      <Alert>{error}</Alert>
      {!error && !summary && <Spinner label="Loading your income..." />}
      {summary && <IncomeDetails summary={summary} />}
    </div>
  );
}

function IncomeDetails({ summary }) {
  const byGig = summary.byGig ?? [];
  const byMonth = summary.byMonth ?? [];

  return (
    <>
      <div className="stat-row">
        <div className="stat">
          <span className="stat-label">Total earned</span>
          <span className="stat-value">{formatRand(summary.totalEarned)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Paid bookings</span>
          <span className="stat-value">{summary.paidBookings ?? 0}</span>
        </div>
      </div>

      <h2>By gig</h2>
      {byGig.length === 0 ? (
        <p className="muted">No income yet. Your earnings appear here once clients book your gigs.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Gig</th>
                <th scope="col">Paid bookings</th>
                <th scope="col" className="amount">
                  Earned
                </th>
              </tr>
            </thead>
            <tbody>
              {byGig.map((row) => (
                <tr key={row.gigId}>
                  <td>{row.title}</td>
                  <td>{row.count}</td>
                  <td className="amount">{formatRand(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>By month</h2>
      {byMonth.length === 0 ? (
        <p className="muted">No monthly figures yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Paid bookings</th>
                <th scope="col" className="amount">
                  Earned
                </th>
              </tr>
            </thead>
            <tbody>
              {byMonth.map((row) => (
                <tr key={row.month}>
                  <td>{formatMonth(row.month)}</td>
                  <td>{row.count}</td>
                  <td className="amount">{formatRand(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
