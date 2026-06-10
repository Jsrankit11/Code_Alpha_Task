import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Github, ShieldCheck, Mail, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 text-xl font-extrabold text-white">
              <span className="bg-emerald-500 text-white rounded-lg p-1.5 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span>AlphaShop</span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              Designed with premium Apple/Amazon aesthetics. Built for the CodeAlpha Internship Portfolio submission.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/shop" className="hover:text-emerald-400 transition-colors">Catalog Shop</Link></li>
              <li><Link to="/about" className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact Support</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/profile" className="hover:text-emerald-400 transition-colors">My Profile</Link></li>
              <li><Link to="/orders" className="hover:text-emerald-400 transition-colors">Track Orders</Link></li>
              <li><span className="flex items-center space-x-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> <span>Secure Payments</span></span></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Office Contact</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-slate-500" />
                <span>support@alphashop.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-slate-500" />
                <span>+1 (800) 123-4567</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs gap-4 text-slate-500">
          <p>&copy; {new Date().getFullYear()} AlphaShop. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
