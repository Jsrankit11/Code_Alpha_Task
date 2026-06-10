import React, { useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';

const Contact = () => {
  const { showToast } = useContext(ToastContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }

    setSubmitting(true);

    // Simulate sending message
    setTimeout(() => {
      showToast('Your message has been sent successfully! (Simulated)', 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSubmitting(false);
    }, 1200);
  };

  const contactOptions = [
    {
      icon: <Phone className="h-5 w-5 text-emerald-500" />,
      label: 'Customer Hotlines',
      val: '+1 (800) 555-0199',
      desc: 'Mon - Fri, 9am - 6pm PST',
    },
    {
      icon: <Mail className="h-5 w-5 text-emerald-500" />,
      label: 'Support Emails',
      val: 'support@alphashop.com',
      desc: 'Typically responds in 12 hours',
    },
    {
      icon: <MapPin className="h-5 w-5 text-emerald-500" />,
      label: 'Corporate Office',
      val: 'Apple Way, Cupertino, CA 95014',
      desc: 'United States',
    },
  ];

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <Breadcrumbs paths={[{ name: 'Contact' }]} />

          {/* Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Connect With Our Support Team
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Have a question about order delivery, account recovery, or products specs? Let us know, and our customer support will verify your inquiries shortly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Quick Contact Details Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {contactOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs flex items-start space-x-4"
                >
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-xl flex-shrink-0 mt-0.5">
                    {opt.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-0.5">
                      {opt.label}
                    </h4>
                    <span className="block font-semibold text-slate-900 dark:text-white text-sm">
                      {opt.val}
                    </span>
                    <span className="block text-[11px] text-slate-550 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </span>
                  </div>
                </div>
              ))}

              <div className="bg-emerald-900/5 dark:bg-emerald-950/20 border border-emerald-500/10 p-5 rounded-2xl text-center space-y-3">
                <HelpCircle className="h-8 w-8 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Need Quick Answers?</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Check out our interactive help widgets or admin panel instructions to manage products effortlessly.
                </p>
              </div>
            </div>

            {/* Interactive Form Panel */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 sm:p-8 rounded-2xl shadow-xs">
              <h3 className="font-bold text-base text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 mb-6 flex items-center space-x-2">
                <Send className="h-4.5 w-4.5 text-emerald-500" />
                <span>Send support Message</span>
              </h3>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Order Tracking Inquiry"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">How can we help? *</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your issue or feedback in detail..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs text-slate-800 dark:text-slate-200 resize-none"
                  ></textarea>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-550 font-bold uppercase tracking-wider py-3 px-8 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all w-full sm:w-auto shadow-md hover:shadow-lg"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Contact;
