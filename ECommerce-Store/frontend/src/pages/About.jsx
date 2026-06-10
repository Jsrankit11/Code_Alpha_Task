import React from 'react';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { Award, ShieldCheck, Heart, Users, Activity } from 'lucide-react';

const About = () => {
  const values = [
    {
      icon: <Award className="h-6 w-6 text-emerald-500" />,
      title: 'Premium Quality',
      desc: 'We source and verify the finest tech products and accessories, ensuring clean aesthetics and long-lasting durability.',
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-emerald-500" />,
      title: 'Trusted Security',
      desc: 'Every transaction is encrypted, and your user profiles are stored with industry-grade hashed authentication.',
    },
    {
      icon: <Heart className="h-6 w-6 text-emerald-500" />,
      title: 'Customer Obsession',
      desc: 'Inspired by Amazon, we work backwards from the customer’s needs, offering rapid shipping and responsive, friendly support.',
    },
  ];

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <Breadcrumbs paths={[{ name: 'About Us' }]} />

          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xxs font-extrabold uppercase tracking-widest text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1 rounded-full">
              Our Vision
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Designing the Future of Digital Commerce
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              AlphaShop is a premium e-commerce playground showcasing high-performance UX, responsive grids, and clean design patterns. Combining the aesthetics of Apple with the client-focus of Amazon, we build web experiences that feel incredibly responsive, alive, and modern.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((val, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs space-y-4 hover:shadow-xs transition-shadow duration-300"
              >
                <div className="bg-emerald-50 dark:bg-emerald-950/20 w-fit p-3 rounded-xl">
                  {val.icon}
                </div>
                <h3 className="font-bold text-slate-950 dark:text-white text-base">
                  {val.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Stats section */}
          <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800/60 p-8 rounded-3xl text-center shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 relative z-10">
              <div className="space-y-1">
                <span className="block text-3xl font-extrabold text-white">99.9%</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Service Uptime</span>
              </div>
              <div className="space-y-1">
                <span className="block text-3xl font-extrabold text-white">15K+</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Global Customers</span>
              </div>
              <div className="space-y-1">
                <span className="block text-3xl font-extrabold text-white">24h</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average Shipping</span>
              </div>
              <div className="space-y-1">
                <span className="block text-3xl font-extrabold text-white">4.9 ★</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Review Average</span>
              </div>
            </div>
          </div>

          {/* Team / Focus Card */}
          <div className="flex flex-col md:flex-row items-center gap-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 p-8 shadow-xs">
            <div className="w-full md:w-1/2 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Engineered for High-Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Our platform leverages lightweight state-management via Context API, dynamic styling via Tailwind CSS, and lightning-fast route loads with Vite. The backend runs on Node.js/Express, incorporating intelligent fallback databases to ensure zero downtime or friction for offline testing.
              </p>
              <div className="flex items-center space-x-2.5 text-xs text-emerald-500 font-bold">
                <Activity className="h-4.5 w-4.5 animate-pulse" />
                <span>Zero-latency local MongoDB memory buffer</span>
              </div>
            </div>
            
            <div className="w-full md:w-1/2 h-48 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop"
                alt="Productivity setup"
                className="object-cover w-full h-full opacity-90 dark:opacity-85"
              />
            </div>
          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default About;
