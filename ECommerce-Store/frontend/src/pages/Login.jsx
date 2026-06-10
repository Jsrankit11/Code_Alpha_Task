import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import { Lock, Mail, ArrowRight, Loader } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, userInfo } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const navigate = useNavigate();
  const location = useLocation();
  const redirect = new URLSearchParams(location.search).get('redirect') || '';

  useEffect(() => {
    if (userInfo) {
      navigate(redirect ? `/${redirect}` : '/');
    }
  }, [userInfo, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      await login(email, password, rememberMe);
      showToast('Welcome back!', 'success');
      setSubmitting(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
      setSubmitting(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-16 px-4 transition-colors duration-300">
        <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
          
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sign In</h2>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-2">
              New customer?{' '}
              <Link to={redirect ? `/register?redirect=${redirect}` : '/register'} className="text-emerald-500 hover:text-emerald-600 font-bold underline">
                Create an account
              </Link>
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-xs text-center">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-405 dark:text-slate-400 mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com / john@example.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xxs font-bold uppercase text-slate-405 dark:text-slate-400">Password</label>
                  <Link to="/forgot-password" className="text-xxs text-emerald-500 hover:underline font-bold">Forgot Password?</Link>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="password123"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Remember Me Option */}
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-emerald-500 border-slate-300 rounded focus:ring-emerald-400 dark:bg-slate-800 dark:border-slate-700"
              />
              <span className="text-xxs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Remember Me</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-emerald-600 focus:outline-none items-center space-x-2 transition-all"
            >
              {submitting ? (
                <Loader className="animate-spin h-4 w-4" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Login;
