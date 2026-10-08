import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import BookGigPage from './pages/BookGigPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import GigDetailPage from './pages/GigDetailPage.jsx';
import GigFormPage from './pages/GigFormPage.jsx';
import GigListPage from './pages/GigListPage.jsx';
import IncomePage from './pages/IncomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyGigsPage from './pages/MyGigsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';

// Every page of the app and the URL it lives at. Each teammate fills in their own page file;
// nobody needs to edit this list unless a new page is added.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/gigs" replace />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="gigs" element={<GigListPage />} />
        <Route path="gigs/:id" element={<GigDetailPage />} />
        <Route path="gigs/:id/book" element={<BookGigPage />} />
        <Route path="freelancer/gigs" element={<MyGigsPage />} />
        <Route path="freelancer/gigs/new" element={<GigFormPage />} />
        <Route path="freelancer/gigs/:id/edit" element={<GigFormPage />} />
        <Route path="freelancer/income" element={<IncomePage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="admin/users" element={<AdminUsersPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
