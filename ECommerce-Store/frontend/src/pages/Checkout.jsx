import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import API from '../services/api';
import { MapPin, CreditCard, ShoppingBag, Loader } from 'lucide-react';

const Checkout = () => {
  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useContext(CartContext);
  const { userInfo } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const navigate = useNavigate();

  // Local Form states (Preloaded with saved user profile address properties!)
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [payment, setPayment] = useState('PayPal');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userInfo && userInfo.address) {
      setAddress(userInfo.address.street || '');
      setCity(userInfo.address.city || '');
      setPostalCode(userInfo.address.postalCode || '');
      setCountry(userInfo.address.country || '');
    }
  }, [userInfo]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!address || !city || !postalCode || !country) {
      setError('Please fill in all shipping details.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderPayload = {
        orderItems: cartItems,
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: payment,
        itemsPrice: Number(itemsPrice),
        shippingPrice: Number(shippingPrice),
        taxPrice: Number(taxPrice),
        totalPrice: Number(totalPrice),
      };

      const { data } = await API.post('/api/orders', orderPayload);
      
      clearCart();
      showToast('Order placed successfully!', 'success');
      navigate(`/order-success?id=${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit order.');
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-16 flex items-center justify-center">
        <div className="text-center bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs max-w-sm">
          <p className="text-slate-550 dark:text-slate-400 text-sm mb-4">Your cart is empty.</p>
          <Link to="/shop" className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold uppercase tracking-wider py-2.5 px-6 rounded-lg text-xxs">Go Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Breadcrumbs paths={[{ name: 'Checkout' }]} />

          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-8">Checkout</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-6 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Input Details (2/3 cols) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Shipping Address */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
                  <MapPin className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Shipping Address</span>
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. 123 Apple Highway"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Cupertino"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Postal Code</label>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="e.g. 95014"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Country</label>
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="e.g. United States"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
                  <CreditCard className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Payment Method</span>
                </h2>

                <div className="space-y-3">
                  <label className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 p-3.5 rounded-xl cursor-pointer hover:bg-slate-100/30">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="PayPal"
                      checked={payment === 'PayPal'}
                      onChange={(e) => setPayment(e.target.value)}
                      className="h-4 w-4 text-emerald-500 focus:ring-emerald-400"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">PayPal / Cards Gateway</span>
                  </label>
                  <label className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 p-3.5 rounded-xl cursor-pointer hover:bg-slate-100/30">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Stripe"
                      checked={payment === 'Stripe'}
                      onChange={(e) => setPayment(e.target.value)}
                      className="h-4 w-4 text-emerald-500 focus:ring-emerald-400"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Stripe Standard Portal</span>
                  </label>
                </div>
              </div>

            </div>

            {/* Order Summary (1/3 cols) */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <ShoppingBag className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Items Summary</span>
                </h3>

                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-1">
                  {cartItems.map((item) => (
                    <div key={item.product} className="flex justify-between items-center py-3 text-xs text-slate-655 dark:text-slate-350">
                      <div className="flex items-center space-x-2.5">
                        <img src={item.image} alt={item.name} className="w-8 h-8 object-cover rounded-md" />
                        <span className="font-semibold line-clamp-1 w-32">{item.name}</span>
                      </div>
                      <span>{item.qty} x ${item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800 dark:text-white">${itemsPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping fee</span>
                    <span className="font-semibold text-slate-800 dark:text-white">{Number(shippingPrice) === 0 ? 'FREE' : `$${shippingPrice}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (15% GST)</span>
                    <span className="font-semibold text-slate-800 dark:text-white">${taxPrice}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Grand Total</span>
                    <span>${totalPrice}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-500 font-bold uppercase tracking-wider py-4 rounded-xl text-xxs flex justify-center items-center space-x-2"
                >
                  {loading ? <Loader className="animate-spin h-4 w-4" /> : <span>Place Order</span>}
                </button>
              </div>
            </div>

          </form>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Checkout;
