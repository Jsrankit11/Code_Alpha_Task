import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import { ArrowLeft, Mail, Send, CheckCircle2 } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [mockToken, setMockToken] = useState('');

  const { forgotPassword } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide an email.');
      return;
    }
    setError('');
    setSuccess('');
    setMockToken('');
    setSubmitting(true);

    try {
      const { message, resetToken } = await forgotPassword(email);
      setSuccess(message);
      setMockToken(resetToken);
      showToast('Reset request received!', 'success');
      setSubmitting(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit password reset request.');
      setSubmitting(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-16 px-4 transition-colors duration-300">
        <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
          
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Recover Password</h2>
            <p className="text-xs text-slate-500 dark:text-slate-450 mt-2">
              Enter your email address and we will generate a simulated reset link.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-xs text-center">
              {error}
            </div>
          )}

          {success ? (
            <div className="space-y-4 text-center">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl text-xs flex flex-col items-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
                <span className="font-semibold">{success}</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800 text-[10px] text-left">
                <span className="text-slate-400 font-bold uppercase block mb-1">Simulated JWT Reset Token</span>
                <span className="font-mono text-slate-700 dark:text-slate-350 break-all">{mockToken}</span>
              </div>

              <Link to="/login" className="inline-flex items-center space-x-1.5 text-xs text-emerald-500 font-bold hover:underline">
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Login</span>
              </Link>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-405 dark:text-slate-400 mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter account email"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-emerald-600 focus:outline-none items-center space-x-2 transition-all"
              >
                {submitting ? 'Generating link...' : 'Generate Reset Link'}
              </button>

              <div className="text-center pt-2">
                <Link to="/login" className="inline-flex items-center space-x-1 text-xxs text-slate-500 dark:text-slate-400 hover:text-emerald-500 font-bold">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </AnimatedPage>
  );
};

export default ForgotPassword;
