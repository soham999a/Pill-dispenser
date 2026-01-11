import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, HeartPulse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import './Auth.css';

export default function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            return setError('Passwords do not match');
        }

        try {
            setError('');
            setLoading(true);
            await signup(email, password, name);
            navigate('/dashboard');
        } catch (err) {
            setError('Failed to create an account: ' + err.message);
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
                    <h2 className="auth-title">Get Started</h2>
                    <p className="auth-subtitle">Join PillKeep to manage your system</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && <div className="u-mb-4 u-p-3 u-bg-red-light u-text-red u-text-sm u-rounded-md">{error}</div>}

                    <Input
                        label="Full Name"
                        type="text"
                        id="name"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="u-mb-4"
                    />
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
                    <Input
                        label="Confirm Password"
                        type="password"
                        id="confirmPassword"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="u-mb-4"
                    />

                    <Button fullWidth type="submit" size="lg" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </Button>

                    <div className="u-mt-4 u-text-center u-text-sm">
                        Already have an account? <Link to="/login" className="u-text-primary u-font-medium">Sign In</Link>
                    </div>

                    <div className="auth-secure">
                        <ShieldCheck size={16} />
                        <span>Secure Signup</span>
                    </div>
                </form>
            </div>
        </div>
    );
}
