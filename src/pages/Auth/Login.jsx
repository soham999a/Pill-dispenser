import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, HeartPulse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import './Auth.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setLoading(true);
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Failed to sign in: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-icon">
                        <HeartPulse size={32} />
                    </div>
                    <h2 className="auth-title">Welcome Back</h2>
                    <p className="auth-subtitle">Sign in to manage pill dispenser</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && <div className="u-mb-4 u-p-3 u-bg-red-light u-text-red u-text-sm u-rounded-md">{error}</div>}

                    <Input
                        label="Email Address"
                        type="email"
                        id="email"
                        placeholder="caregiver@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="u-mb-4"
                    />
                    <Input
                        label="Password"
                        type="password"
                        id="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="u-mb-4"
                    />

                    <Button fullWidth type="submit" size="lg" disabled={loading}>
                        {loading ? 'Signing In...' : 'Sign In'}
                    </Button>

                    <div className="u-mt-4 u-text-center u-text-sm">
                        Need an account? <Link to="/signup" className="u-text-primary u-font-medium">Sign Up</Link>
                    </div>

                    <div className="auth-secure">
                        <ShieldCheck size={16} />
                        <span>Secure Login</span>
                    </div>
                </form>
            </div>
        </div>
    );
}
