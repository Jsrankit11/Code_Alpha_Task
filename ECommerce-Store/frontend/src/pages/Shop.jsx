import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import API from '../services/api';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { GridSkeleton } from '../components/Skeletons';
import { Search, Star, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

const Shop = () => {
  const location = useLocation();

  // Parse URL queries
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';
  const initialCategory = queryParams.get('category') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering states
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState('');
  const [priceRange, setPriceRange] = useState(1500); // Max price slider limit
  const [sortType, setSortType] = useState('newest');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/api/products');
        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch catalog.');
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Filter logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !category || p.category === category;
    const matchesBrand = !brand || p.brand === brand;
    const matchesPrice = p.price <= priceRange;

    return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
  });

  // Sort logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortType === 'price-low') return a.price - b.price;
    if (sortType === 'price-high') return b.price - a.price;
    if (sortType === 'rating') return b.rating - a.rating;
    return new Date(b.createdAt) - new Date(a.createdAt); // newest first
  });

  // Unique filters lists
  const categoriesList = [...new Set(products.map((p) => p.category))];
  const brandsList = [...new Set(products.map((p) => p.brand))];

  // Pagination calculations
  const indexOfLastProduct = currentPage * itemsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - itemsPerPage;
  const currentProducts = sortedProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const handlePageChange = (pageNum) => {
    setCurrentPage(pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Breadcrumbs paths={[{ name: 'Shop', url: '/shop' }]} />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Sidebar Filters (1/4 cols) */}
            <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl h-fit space-y-6 shadow-xs">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <SlidersHorizontal className="h-4.5 w-4.5 text-emerald-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Filters</h3>
              </div>

              {/* Live Search */}
              <div className="space-y-2">
                <label className="block text-xxs font-bold uppercase tracking-wider text-slate-400">Search text</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search query..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <label className="block text-xxs font-bold uppercase tracking-wider text-slate-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2 text-xs focus:outline-none text-slate-705 dark:text-slate-200"
                >
                  <option value="">All Categories</option>
                  {categoriesList.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Brands */}
              <div className="space-y-2">
                <label className="block text-xxs font-bold uppercase tracking-wider text-slate-400">Brand</label>
                <select
                  value={brand}
                  onChange={(e) => { setBrand(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2 text-xs focus:outline-none text-slate-705 dark:text-slate-200"
                >
                  <option value="">All Brands</option>
                  {brandsList.map((br) => (
                    <option key={br} value={br}>{br}</option>
                  ))}
                </select>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xxs font-bold uppercase tracking-wider text-slate-400">
                  <span>Max Price</span>
                  <span className="text-emerald-500 font-extrabold text-[11px]">${priceRange}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1500"
                  step="50"
                  value={priceRange}
                  onChange={(e) => { setPriceRange(Number(e.target.value)); setCurrentPage(1); }}
                  className="w-full h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <button
                onClick={() => {
                  setSearch('');
                  setCategory('');
                  setBrand('');
                  setPriceRange(1500);
                  setSortType('newest');
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold uppercase tracking-wider py-2.5 rounded-lg text-xxs"
              >
                Reset Filters
              </button>
            </div>

            {/* Catalog Grid Area (3/4 cols) */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-4 rounded-2xl gap-4 shadow-xxs">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Showing <span className="font-bold text-slate-800 dark:text-white">{indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, sortedProducts.length)}</span> of <span className="font-bold text-slate-800 dark:text-white">{sortedProducts.length}</span> items
                </span>

                <div className="flex items-center space-x-2 text-xs">
                  <ArrowUpDown className="h-4 w-4 text-slate-400" />
                  <select
                    value={sortType}
                    onChange={(e) => setSortType(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-1.5 px-3 focus:outline-none text-slate-705 dark:text-slate-200"
                  >
                    <option value="newest">Newest Arrival</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Average Rating</option>
                  </select>
                </div>
              </div>

              {/* Products listing */}
              {loading ? (
                <GridSkeleton count={6} />
              ) : currentProducts.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 py-16 text-center text-slate-500 dark:text-slate-455">
                  No catalog items match your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {currentProducts.map((p) => (
                    <div
                      key={p._id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xxs hover:shadow-md overflow-hidden flex flex-col justify-between group h-full transition-all duration-300"
                    >
                      <Link to={`/product/${p._id}`} className="block relative pt-[75%] overflow-hidden bg-slate-105 dark:bg-slate-850">
                        <img src={p.image} alt={p.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        {p.countInStock === 0 && (
                          <span className="absolute top-2 right-2 bg-red-500 text-white text-[9px] px-2 py-0.5 rounded font-extrabold uppercase shadow">Out of stock</span>
                        )}
                      </Link>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-xxs text-emerald-500 font-bold uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded">
                            {p.category}
                          </span>
                          <Link to={`/product/${p._id}`} className="block mt-1.5">
                            <h4 className="font-bold text-slate-800 dark:text-slate-250 hover:text-emerald-500 text-xs sm:text-sm line-clamp-2">{p.name}</h4>
                          </Link>
                          <div className="flex items-center space-x-1 mt-1 text-yellow-500 text-xs">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            <span className="font-semibold">{p.rating}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                          <span className="font-bold text-slate-900 dark:text-white">${p.price.toFixed(2)}</span>
                          <Link to={`/product/${p._id}`} className="bg-slate-900 hover:bg-emerald-600 text-white text-xxs font-bold uppercase px-3.5 py-2 rounded-lg">
                            Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-center space-x-1.5 pt-6">
                  {[...Array(totalPages).keys()].map((p) => (
                    <button
                      key={p + 1}
                      onClick={() => handlePageChange(p + 1)}
                      className={`h-9 w-9 text-xs font-bold rounded-lg ${
                        currentPage === p + 1
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow'
                          : 'bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      {p + 1}
                    </button>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Shop;
