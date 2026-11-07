import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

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
      //--DISPLAY SECURITY ERROR MESSAGE--//
      const message = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="page page-narrow">
      <h1>Log in</h1>
      {location.state?.justRegistered && <Alert type="success">Account created. You can log in now.</Alert>}
      {notice && <Alert type="info">{notice}</Alert>}
      
      {/* This Alert component will now show the lockout message from the server */}
      {error && <Alert type="error">{error}</Alert>}
      
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
        />
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="muted">
        No account yet? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}