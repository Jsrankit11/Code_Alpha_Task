import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { DetailSkeleton } from '../components/Skeletons';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { Star, ShoppingCart, MessageSquare, AlertCircle, ArrowLeft, Check } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useContext(CartContext);
  const { userInfo } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState('');

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchProductData = async () => {
    try {
      const { data } = await API.get(`/api/products/${id}`);
      setProduct(data);
      setActiveImage(data.image);

      // Fetch related products (same category)
      const { data: allProducts } = await API.get('/api/products');
      const related = allProducts.filter((p) => p.category === data.category && p._id !== data._id);
      setRelatedProducts(related.slice(0, 4));

      setLoading(false);
    } catch (err) {
      setError('Product details could not be loaded.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    showToast(`${product.name} added to cart!`, 'success');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError('Review comment cannot be empty.');
      return;
    }
    setReviewLoading(true);
    setReviewError('');

    try {
      await API.post(`/api/products/${id}/reviews`, { rating, comment });
      showToast('Review submitted successfully!', 'success');
      setComment('');
      setRating(5);
      fetchProductData(); // reload details
      setReviewLoading(false);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Error submitting review.');
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DetailSkeleton />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-16 text-center text-red-500 font-semibold">
        <p className="text-xl mb-4">{error || 'Product not found'}</p>
        <Link to="/shop" className="inline-flex items-center space-x-1 text-slate-800 dark:text-white font-bold uppercase tracking-wider text-xs"><ArrowLeft className="h-4 w-4" /> <span>Back to Catalog</span></Link>
      </div>
    );
  }

  // Gallery images mockup
  const galleryImages = [product.image, 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=60'];

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Breadcrumbs paths={[{ name: 'Shop', url: '/shop' }, { name: product.name }]} />

          {/* Details Block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs mb-8">
            
            {/* Gallery Images (Left Side) */}
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 h-96 md:h-[450px]">
                <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex space-x-3">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 bg-slate-100 dark:bg-slate-950 ${
                      activeImage === img ? 'border-emerald-500' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <img src={img} alt="Gallery Tile" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product description info (Right Side) */}
            <div className="flex flex-col justify-between">
              <div>
                <span className="text-xxs text-emerald-500 font-bold uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded">
                  {product.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3 leading-tight">{product.name}</h1>
                <p className="text-xxs text-slate-400 font-bold uppercase tracking-widest mt-1">Brand: {product.brand}</p>

                {/* Rating */}
                <div className="flex items-center space-x-1 mt-4 text-yellow-500 text-sm">
                  <Star className="h-4.5 w-4.5 fill-current" />
                  <span className="font-semibold text-slate-800 dark:text-slate-350">{product.rating}</span>
                  <span className="text-xxs text-slate-400">({product.numReviews} customer reviews)</span>
                </div>

                <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white mt-6">${product.price.toFixed(2)}</div>
                
                <p className="text-slate-655 dark:text-slate-300 text-xs sm:text-sm mt-6 leading-relaxed">{product.description}</p>
              </div>

              {/* Action Box */}
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center text-xs mb-4">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Inventory Status:</span>
                  {product.countInStock > 0 ? (
                    <span className="inline-flex items-center space-x-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider text-xxs"><Check className="h-3.5 w-3.5" /> <span>In Stock</span></span>
                  ) : (
                    <span className="text-red-500 bg-red-50 dark:bg-red-950/20 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider text-xxs">Out of Stock</span>
                  )}
                </div>

                {product.countInStock > 0 && (
                  <div className="flex items-center space-x-4 mb-6">
                    <span className="text-xs font-semibold text-slate-550 dark:text-slate-400">Qty Selector</span>
                    <select
                      value={qty}
                      onChange={(e) => setQty(Number(e.target.value))}
                      className="bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 rounded-lg p-1 px-3 text-xs focus:outline-none"
                    >
                      {[...Array(product.countInStock).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>{x + 1}</option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  onClick={handleAddToCart}
                  disabled={product.countInStock === 0}
                  className={`w-full flex items-center justify-center space-x-2 font-bold uppercase tracking-wider py-4 rounded-xl text-xs ${
                    product.countInStock > 0
                      ? 'bg-slate-900 hover:bg-emerald-600 text-white shadow-lg shadow-slate-900/10'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/60 dark:bg-slate-800 dark:border-transparent dark:text-slate-600'
                  }`}
                >
                  <ShoppingCart className="h-4.5 w-4.5" />
                  <span>Add to Cart</span>
                </button>
              </div>

            </div>
          </div>

          {/* Related products & Reviews section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Reviews (2/3 cols) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Form write comment */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center space-x-2 mb-4">
                  <MessageSquare className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Write customer review</span>
                </h3>

                {userInfo ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    {reviewError && <div className="text-red-500 text-xs font-semibold">{reviewError}</div>}

                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Star rating</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-850 dark:text-slate-200 text-xs rounded-lg p-2 focus:outline-none"
                      >
                        <option value="5">5 Stars - Excellent</option>
                        <option value="4">4 Stars - Good</option>
                        <option value="3">3 Stars - Average</option>
                        <option value="2">2 Stars - Fair</option>
                        <option value="1">1 Star - Poor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Feedback comment</label>
                      <textarea
                        rows="3"
                        required
                        placeholder="Write your review here..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs focus:outline-none text-slate-850 dark:text-slate-200"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="bg-slate-900 hover:bg-emerald-650 text-white font-bold uppercase tracking-wider py-2 px-6 rounded-lg text-xxs disabled:opacity-50"
                    >
                      {reviewLoading ? 'Submitting...' : 'Submit'}
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-center border border-slate-100 dark:border-slate-850 text-xs text-slate-500">
                    <AlertCircle className="h-5 w-5 text-amber-500 mx-auto mb-1.5" />
                    Please <Link to="/login" className="text-emerald-500 underline font-bold">Sign In</Link> to submit a product review.
                  </div>
                )}
              </div>

              {/* Reviews Feed list */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-6">Customer Reviews</h3>

                {product.reviews.length === 0 ? (
                  <p className="text-slate-400 text-xs py-4">No reviews yet. Be the first to share your thoughts!</p>
                ) : (
                  <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800">
                    {product.reviews.map((rev) => (
                      <div key={rev._id} className="pt-6 first:pt-0">
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{rev.name}</span>
                          <span className="text-xxs text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center text-yellow-500 text-xs mb-2">
                          {[...Array(5).keys()].map((star) => (
                            <Star key={star} className={`h-3 w-3 ${star < rev.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                          ))}
                        </div>
                        <p className="text-slate-655 dark:text-slate-350 text-xs leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Related products (1/3 cols) */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Related Products</h3>
              {relatedProducts.length === 0 ? (
                <p className="text-slate-400 text-xxs pl-1">No similar products found.</p>
              ) : (
                <div className="space-y-4">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel._id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-4 rounded-xl flex items-center space-x-3.5 shadow-xxs hover:shadow-sm"
                    >
                      <img src={rel.image} alt={rel.name} className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                      <div className="flex-1 min-w-0">
                        <Link to={`/product/${rel._id}`} className="font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-500 text-xs line-clamp-1 block">
                          {rel.name}
                        </Link>
                        <span className="font-extrabold text-slate-950 dark:text-white text-xs block mt-0.5">${rel.price.toFixed(2)}</span>
                      </div>
                    </div>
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

export default ProductDetail;
