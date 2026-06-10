import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { CreditCard, Calendar, CheckCircle2, AlertTriangle, Package2 } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payLoading, setPayLoading] = useState(null);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/api/orders/myorders');
      setOrders(data.reverse()); // latest first
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching orders');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSimulatePayment = async (orderId) => {
    setPayLoading(orderId);
    try {
      await API.put(`/api/orders/${orderId}/pay`, {
        id: 'PAY-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        status: 'COMPLETED',
        update_time: new Date().toISOString(),
        email_address: 'john@example.com',
      });
      fetchOrders();
      setPayLoading(null);
    } catch (err) {
      console.error(err);
      setPayLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8 flex items-center space-x-2">
          <Package2 className="h-6 w-6 text-green-500" />
          <span>My Order History</span>
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-100">
            <p className="text-slate-500 text-lg mb-4">You have not placed any orders yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row justify-between gap-6"
              >
                <div className="flex-1 space-y-4">
                  {/* Order Top Bar info */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <div>
                      Order ID:{' '}
                      <span className="font-semibold text-slate-700 uppercase">{order._id.substring(18)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="font-semibold text-slate-800">
                      Total: <span className="text-sm font-bold text-slate-900">${order.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-2">
                    {order.orderItems.map((item) => (
                      <div key={item._id} className="flex items-center space-x-3 text-sm">
                        <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded bg-slate-100" />
                        <div className="flex-1">
                          <span className="font-medium text-slate-800 line-clamp-1">{item.name}</span>
                          <span className="text-xs text-slate-400">
                            {item.qty} x ${item.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Address Summary */}
                  <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded border border-slate-100">
                    <span className="font-bold text-slate-600 block mb-0.5">Shipping to:</span>
                    {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode},{' '}
                    {order.shippingAddress.country}
                  </div>
                </div>

                {/* Status and Action Buttons */}
                <div className="flex flex-col justify-between items-start md:items-end w-full md:w-64 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 gap-4">
                  <div className="space-y-2.5 w-full">
                    {/* Paid status */}
                    <div className="flex items-center space-x-2 text-sm">
                      {order.isPaid ? (
                        <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Paid</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Pending Payment</span>
                        </span>
                      )}
                    </div>

                    {/* Delivered status */}
                    <div className="flex items-center space-x-2 text-sm">
                      {order.isDelivered ? (
                        <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Delivered</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Preparing Delivery</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Payment Simulator Button */}
                  {!order.isPaid && (
                    <button
                      onClick={() => handleSimulatePayment(order._id)}
                      disabled={payLoading === order._id}
                      className="w-full bg-green-600 text-white hover:bg-green-700 font-bold uppercase tracking-wider py-2 rounded text-xxs flex items-center justify-center space-x-1.5"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>{payLoading === order._id ? 'Paying...' : 'Simulate Payment'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
