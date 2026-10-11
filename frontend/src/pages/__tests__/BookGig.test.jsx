import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BookGig from '../BookGig';
import { api } from '../../api/api';

vi.mock('../../api/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockGig = {
  data: {
    data: {
      _id: 'gig123',
      title: 'Build a React App',
      description: 'A nice gig',
      price: 1500,
      freelancer: { username: 'atlegang' },
    },
  },
};

describe('BookGig page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the gig details', async () => {
    api.get.mockResolvedValueOnce(mockGig);

    render(
      <MemoryRouter initialEntries={['/gigs/gig123/book']}>
        <Routes>
          <Route path="/gigs/:gigId/book" element={<BookGig />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Build a React App')).toBeInTheDocument();
    expect(screen.getByText(/R1500/)).toBeInTheDocument();
  });

  it('creates a booking and shows confirmation', async () => {
    api.get.mockResolvedValueOnce(mockGig);
    api.post.mockResolvedValueOnce({
      data: {
        data: {
          booking: { gigTitle: 'Build a React App' },
          transaction: {
            reference: 'TXN-ABC123',
            amount: 1500,
            currency: 'ZAR',
            status: 'completed',
          },
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/gigs/gig123/book']}>
        <Routes>
          <Route path="/gigs/:gigId/book" element={<BookGig />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText('Build a React App');
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/booking confirmed/i)).toBeInTheDocument();
      expect(screen.getByText(/TXN-ABC123/)).toBeInTheDocument();
    });
  });

  it('shows an error if the booking fails', async () => {
    api.get.mockResolvedValueOnce(mockGig);
    api.post.mockRejectedValueOnce({
      response: { data: { message: 'You cannot book your own gig' } },
    });

    render(
      <MemoryRouter initialEntries={['/gigs/gig123/book']}>
        <Routes>
          <Route path="/gigs/:gigId/book" element={<BookGig />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText('Build a React App');
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(
      await screen.findByText(/you cannot book your own gig/i)
    ).toBeInTheDocument();
  });
});