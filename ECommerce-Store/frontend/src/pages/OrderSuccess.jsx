import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import AnimatedPage from '../components/AnimatedPage';
import { CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';

const OrderSuccess = () => {
  const location = useLocation();
  const orderId = new URLSearchParams(location.search).get('id') || 'UNKNOWN';

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-16 flex items-center justify-center transition-colors duration-300">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-8 rounded-2xl shadow-md text-center space-y-6">
          
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Order Confirmed!</h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs">
              Thank you for shopping with AlphaShop. Your transaction completed successfully.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800 text-xs text-left space-y-2">
            <div>
              <span className="text-slate-400 font-bold uppercase block tracking-wider text-[10px]">Order Reference</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-sm uppercase">{orderId}</span>
            </div>
            <div className="border-t border-slate-200/60 dark:border-slate-700/60 pt-2 text-[11px] text-slate-500 dark:text-slate-450">
              A invoice receipt and shipping updates have been sent to your email.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Link
              to="/orders"
              className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold uppercase tracking-wider py-3 rounded-lg text-xxs flex items-center justify-center space-x-1.5"
            >
              <span>Track Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/shop"
              className="flex-1 bg-slate-900 hover:bg-emerald-650 text-white font-bold uppercase tracking-wider py-3 rounded-lg text-xxs flex items-center justify-center space-x-1.5 shadow-md shadow-slate-900/10"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Keep Shopping</span>
            </Link>
          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default OrderSuccess;
