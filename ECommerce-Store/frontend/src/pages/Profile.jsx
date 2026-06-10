import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { User, Mail, Lock, MapPin, Save, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { userInfo, updateProfile } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Address subfields
  const [street, setStreet] = useState(userInfo?.address?.street || '');
  const [city, setCity] = useState(userInfo?.address?.city || '');
  const [postalCode, setPostalCode] = useState(userInfo?.address?.postalCode || '');
  const [country, setCountry] = useState(userInfo?.address?.country || '');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      showToast('Passwords do not match', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name,
        email,
        password: password || undefined,
        address: {
          street,
          city,
          postalCode,
          country,
        },
      });
      showToast('Profile updated successfully!', 'success');
      setPassword('');
      setConfirmPassword('');
      setSaving(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
      setSaving(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <Breadcrumbs paths={[{ name: 'Dashboard', url: '/dashboard' }, { name: 'Profile' }]} />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Profile Settings</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Configure your authentication credentials and default shipping location.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider py-2 px-3 rounded-lg text-[10px] flex items-center space-x-1.5 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-400 p-3 rounded-xl text-xs text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Credentials Form Section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <User className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Account Credentials</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Full Name</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">
                      New Password (leave blank to keep current)
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                      <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                      <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Address Section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <MapPin className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Default Shipping Address</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="123 Apple way"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Cupertino"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Postal/Zip Code</label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="95014"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Country</label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="United States"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-550 font-bold uppercase tracking-wider py-3 px-8 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile settings'}</span>
              </button>
            </div>
          </form>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Profile;
