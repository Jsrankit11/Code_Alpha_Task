import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { User, CreditCard, ShoppingBag, MapPin, Edit3 } from 'lucide-react';

const Dashboard = () => {
  const { userInfo } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/api/orders/myorders');
        setOrders(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const totalSpent = orders.reduce((acc, order) => {
    return acc + (order.isPaid ? order.totalPrice : 0);
  }, 0);

  const pendingOrders = orders.filter((o) => !o.isDelivered);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <Breadcrumbs paths={[{ name: 'Dashboard' }]} />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Workspace Account</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Hello, {userInfo.name}. Manage your orders and shipping preferences here.</p>
            </div>
            <Link
              to="/profile"
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-550 font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg text-xxs flex items-center space-x-1.5"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Settings</span>
            </Link>
          </div>

          {/* User Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs flex items-center space-x-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3"><ShoppingBag className="h-6 w-6" /></div>
              <div>
                <span className="block text-2xl font-extrabold text-slate-850 dark:text-white">{orders.length}</span>
                <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Total Orders</span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs flex items-center space-x-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3"><CreditCard className="h-6 w-6" /></div>
              <div>
                <span className="block text-2xl font-extrabold text-slate-855 dark:text-white">${totalSpent.toFixed(2)}</span>
                <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Total Spent</span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs flex items-center space-x-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3"><User className="h-6 w-6" /></div>
              <div>
                <span className="block text-2xl font-extrabold text-slate-850 dark:text-white">{pendingOrders.length}</span>
                <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Active Deliveries</span>
              </div>
            </div>
          </div>

          {/* Account Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Shipping Address Summary */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                <MapPin className="h-4.5 w-4.5 text-emerald-500" />
                <span>Saved Address</span>
              </h3>

              {userInfo.address?.street ? (
                <div className="text-xs text-slate-655 dark:text-slate-350 space-y-1.5 leading-relaxed">
                  <p><span className="font-semibold text-slate-400 block uppercase text-[10px]">Street</span> {userInfo.address.street}</p>
                  <p><span className="font-semibold text-slate-400 block uppercase text-[10px]">City</span> {userInfo.address.city}, {userInfo.address.postalCode}</p>
                  <p><span className="font-semibold text-slate-400 block uppercase text-[10px]">Country</span> {userInfo.address.country}</p>
                </div>
              ) : (
                <div className="text-slate-400 text-xs py-4 text-center">
                  <p className="mb-3">No default shipping address saved yet.</p>
                  <Link to="/profile" className="text-emerald-500 font-bold hover:underline">Configure Address Now</Link>
                </div>
              )}
            </div>

            {/* Profile info Summary */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                <User className="h-4.5 w-4.5 text-emerald-500" />
                <span>Account Profile</span>
              </h3>

              <div className="text-xs text-slate-655 dark:text-slate-350 space-y-3 leading-relaxed">
                <div>
                  <span className="text-slate-400 font-bold uppercase block text-[10px]">User Name</span>
                  <span className="font-semibold">{userInfo.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block text-[10px]">Email Address</span>
                  <span className="font-semibold">{userInfo.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block text-[10px]">Account Privilege</span>
                  <span className={`inline-block font-semibold px-2 py-0.5 rounded text-[10px] mt-0.5 ${userInfo.isAdmin ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>
                    {userInfo.isAdmin ? 'System Administrator' : 'Standard Customer'}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Dashboard;
