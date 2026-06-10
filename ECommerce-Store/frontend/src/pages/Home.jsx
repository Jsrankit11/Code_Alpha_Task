import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import AnimatedPage from '../components/AnimatedPage';
import { CardSkeleton, GridSkeleton } from '../components/Skeletons';
import { ArrowRight, Star, ShoppingBag, CreditCard, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const { data } = await API.get('/api/products');
        setProducts(data.slice(0, 4)); // Get first 4 featured items
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load featured products');
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  const categories = [
    { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&auto=format&fit=crop&q=60', count: '12 items' },
    { name: 'Accessories', image: 'https://images.unsplash.com/photo-1627124765135-56530125455f?w=400&auto=format&fit=crop&q=60', count: '8 items' },
    { name: 'Fitness', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&auto=format&fit=crop&q=60', count: '5 items' },
  ];

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen transition-colors duration-300">
        
        {/* Apple-style Hero Section */}
        <section className="relative h-[85vh] flex items-center justify-center overflow-hidden bg-slate-900 text-white">
          <div className="absolute inset-0 z-0 opacity-40">
            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1600&auto=format&fit=crop&q=80"
              alt="Hero Backdrop"
              className="w-full h-full object-cover scale-105 animate-pulse-slow"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-slate-900/10 z-0"></div>

          <div className="max-w-4xl mx-auto px-4 text-center z-10 space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1 text-emerald-400 text-xxs font-bold uppercase tracking-widest"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Apple & Amazon Inspired Edition</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight"
            >
              Designed for Perfection.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-base sm:text-xl text-slate-350 max-w-2xl mx-auto font-light leading-relaxed"
            >
              Explore premium tech products, minimalist smart gadgets, and lifestyle design units with seamless checkout.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex justify-center pt-4"
            >
              <Link
                to="/shop"
                className="bg-emerald-500 text-white hover:bg-emerald-600 font-bold uppercase tracking-wider py-3.5 px-8 rounded-full text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all"
              >
                <span>Explore Shop</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Features Highlights */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xxs">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 mb-4"><Truck className="h-6 w-6" /></div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Free Express Delivery</h4>
              <p className="text-xxs text-slate-450 dark:text-slate-400 mt-1">On all orders over $100</p>
            </div>
            <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xxs">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 mb-4"><ShieldCheck className="h-6 w-6" /></div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">2 Year Warranty</h4>
              <p className="text-xxs text-slate-450 dark:text-slate-400 mt-1">Full replacement coverage</p>
            </div>
            <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xxs">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 mb-4"><CreditCard className="h-6 w-6" /></div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Secure Transactions</h4>
              <p className="text-xxs text-slate-450 dark:text-slate-400 mt-1">256-bit SSL encrypted gateway</p>
            </div>
            <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xxs">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 mb-4"><ShoppingBag className="h-6 w-6" /></div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">30 Day Returns</h4>
              <p className="text-xxs text-slate-450 dark:text-slate-400 mt-1">Hassle-free return policy</p>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-xxs font-bold text-emerald-500 uppercase tracking-widest mb-2 pl-1">Curated Collections</h2>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-8 pl-1">Shop by Category</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${cat.name}`}
                className="group relative h-64 rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-slate-150 dark:border-slate-800 block"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent"></div>
                <div className="absolute bottom-6 left-6 text-white space-y-1">
                  <h4 className="text-lg font-bold">{cat.name}</h4>
                  <span className="text-xxs text-slate-300 font-semibold uppercase tracking-wider">{cat.count}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pb-24">
          <div className="flex justify-between items-end mb-8 pl-1">
            <div>
              <h2 className="text-xxs font-bold text-emerald-500 uppercase tracking-widest mb-2">Featured Products</h2>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">Highlight Catalog</h3>
            </div>
            <Link to="/shop" className="text-xs font-bold text-emerald-500 hover:text-emerald-600 flex items-center space-x-1 uppercase tracking-wider">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <GridSkeleton count={4} />
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white dark:bg-slate-900 rounded-2xl shadow-xs hover:shadow-md border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col justify-between group h-full transition-all duration-300"
                >
                  <Link to={`/product/${product._id}`} className="block relative pt-[75%] overflow-hidden bg-slate-100 dark:bg-slate-850">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.countInStock === 0 && (
                      <div className="absolute top-3 right-3 bg-red-500 text-white text-xxs px-2.5 py-1 rounded font-bold uppercase tracking-wider shadow">
                        Out of stock
                      </div>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xxs text-emerald-500 font-bold uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded">
                        {product.category}
                      </span>
                      <Link to={`/product/${product._id}`} className="block mt-2">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200 hover:text-emerald-500 dark:hover:text-emerald-400 line-clamp-2 text-sm">
                          {product.name}
                        </h3>
                      </Link>
                      
                      {/* Rating */}
                      <div className="flex items-center space-x-1 mt-2 text-yellow-500">
                        <Star className="h-4.5 w-4.5 fill-current" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-350">{product.rating}</span>
                        <span className="text-xxs text-slate-400">({product.numReviews})</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-base font-bold text-slate-900 dark:text-white">${product.price.toFixed(2)}</span>
                      <Link
                        to={`/product/${product._id}`}
                        className="bg-slate-900 hover:bg-emerald-600 text-white text-xxs font-bold uppercase px-4 py-2.5 rounded-lg tracking-wider transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </AnimatedPage>
  );
};

export default Home;
