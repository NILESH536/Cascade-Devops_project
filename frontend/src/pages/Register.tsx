'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { authApi } from '../lib/apiClient';
import { useAuthStore } from '../lib/store';
import { cn } from '../lib/utils';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (passwordStrength.score < 2) {
      setError('Please choose a stronger password');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.register(name, email, password);
      setAuth(response.user, response.token);
      setSuccess('Account created! Redirecting...');
      setTimeout(() => navigate('/'), 1000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedBackground
        variant="nebula"
        color="#d946ef"
        intensity={1.2}
        interactive={true}
      />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <motion.div
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center mx-auto mb-4 shadow-glow"
              initial={{ scale: 0, rotate: 180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, delay: 0.3, type: 'spring' }}
            >
              <Shield className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-dark-400 mt-2">Join CascadeGuard and start simulating</p>
          </div>

          {error && (
            <motion.div
              className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <p className="text-sm text-rose-300">{error}</p>
            </motion.div>
          )}

          {success && (
            <motion.div
              className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <p className="text-sm text-emerald-300">{success}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="label-text">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="input-field pl-10"
                  required
                  autoComplete="name"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label-text">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  required
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-text">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (e.target.value !== confirmPassword) setConfirmPassword('');
                  }}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-12"
                  required
                  autoComplete="new-password"
                  disabled={isLoading}
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <PasswordStrengthMeter strength={passwordStrength} />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label-text">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                  required
                  autoComplete="new-password"
                  disabled={isLoading}
                />
                {confirmPassword && password !== confirmPassword && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-400">
                    <AlertCircle className="w-5 h-5" />
                  </span>
                )}
                {confirmPassword && password === confirmPassword && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                  </span>
                )}
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-dark-400">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-dark-700/50">
            <p className="text-xs text-dark-500 text-center mb-3">Password Requirements</p>
            <ul className="space-y-1 text-xs text-dark-400">
              <li className="flex items-center gap-2">
                <CheckCircle className={cn('w-4 h-4', passwordStrength.checks.minLength ? 'text-emerald-400' : 'text-dark-500')} />
                At least 8 characters
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className={cn('w-4 h-4', passwordStrength.checks.uppercase ? 'text-emerald-400' : 'text-dark-500')} />
                Uppercase letter
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className={cn('w-4 h-4', passwordStrength.checks.lowercase ? 'text-emerald-400' : 'text-dark-500')} />
                Lowercase letter
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className={cn('w-4 h-4', passwordStrength.checks.number ? 'text-emerald-400' : 'text-dark-500')} />
                Number
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className={cn('w-4 h-4', passwordStrength.checks.special ? 'text-emerald-400' : 'text-dark-500')} />
                Special character
              </li>
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

function getPasswordStrength(password: string) {
  const checks = {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const passedChecks = Object.values(checks).filter(Boolean).length;

  let score = 0;
  if (passedChecks >= 1) score = 1;
  if (passedChecks >= 3) score = 2;
  if (passedChecks >= 4) score = 3;
  if (passedChecks === 5) score = 4;

  return { score, checks };
}

const PasswordStrengthMeter: React.FC<{ strength: ReturnType<typeof getPasswordStrength> }> = ({ strength }) => {
  const colors = ['rose-500', 'amber-500', 'primary-500', 'emerald-500'];
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];

  return (
    <div className="mt-3 space-y-2">
      <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full transition-all duration-300"
          initial={{ width: 0 }}
          animate={{ width: `${((strength.score + 1) / 5) * 100}%` }}
          style={{ backgroundColor: colors[strength.score] }}
        />
      </div>
      <p className="text-xs text-dark-400">
        Password strength: <span className={cn('font-medium', `text-${colors[strength.score]}`)}>{labels[strength.score]}</span>
      </p>
    </div>
  );
};

export default Register;