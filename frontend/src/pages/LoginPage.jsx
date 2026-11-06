import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// A basic working login so the whole team can sign in while building their pages.
// Owner: Arlo, who will finish it (full validation and messages).
export default function LoginPage() {
  const { user, login, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // After logging in, go back to the page the user originally asked for.
  const destination = location.state?.from || '/gigs';
  if (user) return <Navigate to={destination} replace />;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="page page-narrow auth-card">
      <div className="auth-heading">
        <span className="auth-kicker">Welcome back</span>
        <h1>Log in</h1>
        <p>Access your gigs, bookings and payments securely.</p>
      </div>
      {location.state?.justRegistered && <Alert type="success">Account created. You can log in now.</Alert>}
      {notice && <Alert type="info">{notice}</Alert>}
      <Alert>{error}</Alert>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
        />
        <button type="submit" className="btn auth-submit" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="muted auth-footer">
        No account yet? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
