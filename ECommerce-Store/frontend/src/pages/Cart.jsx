import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const { cartItems, addToCart, removeFromCart, itemsPrice, shippingPrice, taxPrice, totalPrice } =
    useContext(CartContext);
  const { showToast } = useContext(ToastContext);
  
  const navigate = useNavigate();

  const handleQtyChange = (item, qty) => {
    addToCart({ _id: item.product, name: item.name, image: item.image, price: item.price, countInStock: item.countInStock }, qty);
    showToast('Cart updated', 'info');
  };

  const handleRemove = (id, name) => {
    removeFromCart(id);
    showToast(`${name} removed from cart`, 'info');
  };

  const handleCheckout = () => {
    navigate('/login?redirect=checkout');
  };

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Breadcrumbs paths={[{ name: 'Cart' }]} />

          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-8 flex items-center space-x-2.5">
            <ShoppingBag className="h-6.5 w-6.5 text-emerald-500" />
            <span>Shopping Cart</span>
          </h1>

          {cartItems.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-xs">
              <p className="text-slate-500 dark:text-slate-400 text-base mb-6 font-semibold">Your shopping cart is empty.</p>
              <Link
                to="/shop"
                className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-500 font-bold uppercase tracking-wider px-6 py-3.5 rounded-xl text-xxs"
              >
                Go to Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Cart Items List */}
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.product}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-xxs gap-4"
                  >
                    <div className="flex items-center space-x-4">
                      <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg bg-slate-100 dark:bg-slate-950" />
                      <div>
                        <Link to={`/product/${item.product}`} className="font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-500 text-xs sm:text-sm line-clamp-1">
                          {item.name}
                        </Link>
                        <p className="text-xxs text-slate-400 font-bold uppercase tracking-wider mt-1">${item.price.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto sm:space-x-6">
                      <div className="flex items-center space-x-2">
                        <span className="text-xxs text-slate-400 font-semibold uppercase">Qty</span>
                        <select
                          value={item.qty}
                          onChange={(e) => handleQtyChange(item, Number(e.target.value))}
                          className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 rounded-lg p-1 px-2 text-xs focus:outline-none"
                        >
                          {[...Array(item.countInStock).keys()].map((x) => (
                            <option key={x + 1} value={x + 1}>{x + 1}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">${(item.price * item.qty).toFixed(2)}</span>
                        <button
                          onClick={() => handleRemove(item.product, item.name)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cart Totals Summary */}
              <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs h-fit space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">Order Summary</h3>

                <div className="space-y-4 text-xs">
                  <div className="flex justify-between text-slate-550 dark:text-slate-400">
                    <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.qty, 0)} items)</span>
                    <span className="font-semibold text-slate-800 dark:text-white">${itemsPrice}</span>
                  </div>
                  <div className="flex justify-between text-slate-550 dark:text-slate-400">
                    <span>Shipping fee</span>
                    <span className="font-semibold text-slate-800 dark:text-white">{Number(shippingPrice) === 0 ? 'FREE' : `$${shippingPrice}`}</span>
                  </div>
                  <div className="flex justify-between text-slate-550 dark:text-slate-400">
                    <span>Estimated Tax (15%)</span>
                    <span className="font-semibold text-slate-800 dark:text-white">${taxPrice}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm font-extrabold text-slate-950 dark:text-white border-t border-slate-100 dark:border-slate-800 pt-4">
                    <span>Grand Total</span>
                    <span>${totalPrice}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-500 font-bold uppercase tracking-wider py-4 rounded-xl text-xxs flex items-center justify-center space-x-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Cart;
