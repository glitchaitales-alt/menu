import { useState, useEffect, useCallback } from 'react';
import { Clock, CheckCircle2, ChefHat, Bell, XCircle } from 'lucide-react';
import { orderAPI, paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { connectSocket, getSocket } from '../services/socket';

const STATUS_CONFIG = {
  pending: { label: 'Awaiting Confirmation', icon: Clock, color: 'text-amber-600 bg-amber-50' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, color: 'text-blue-600 bg-blue-50' },
  preparing: { label: 'Preparing', icon: ChefHat, color: 'text-orange-600 bg-orange-50' },
  ready: { label: 'Ready to Serve', icon: Bell, color: 'text-green-600 bg-green-50' },
  served: { label: 'Served', icon: CheckCircle2, color: 'text-gray-600 bg-gray-50' },
  cancelled: { label: 'Cancelled', icon: XCircle, color: 'text-red-600 bg-red-50' },
};

const STATUS_STEPS = ['confirmed', 'preparing', 'ready', 'served'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { session, settings } = useAuth();

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await orderAPI.getOrders();
      setOrders(data.orders);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const socket = connectSocket(session?.tableNumber);
    socket.on('order:updated', fetchOrders);
    socket.on('orders:refresh', fetchOrders);
    return () => {
      socket.off('order:updated', fetchOrders);
      socket.off('orders:refresh', fetchOrders);
    };
  }, [fetchOrders, session?.tableNumber]);

  const handleConfirm = async (orderId) => {
    setActionLoading(orderId);
    try {
      await orderAPI.confirmOrder(orderId);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePayOnline = async (order) => {
    setActionLoading(order._id);
    try {
      const { data } = await paymentAPI.createRazorpayOrder(order._id);
      const options = {
        key: data.keyId,
        amount: data.amount * 100,
        currency: 'INR',
        name: settings.cafeName,
        description: `Order ${order.orderNumber}`,
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentAPI.verifyPayment({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            fetchOrders();
          } catch {
            alert('Payment verification failed');
          }
        },
        theme: { color: '#b86124' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.message || 'Payment failed to start');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePayReception = async (orderId) => {
    setActionLoading(orderId);
    try {
      await orderAPI.setPaymentMethod(orderId, 'reception');
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-400">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <ShoppingBagIcon />
        <p className="text-gray-500 mt-4">No orders yet. Browse the menu to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold text-gray-900">Your Orders</h2>
      {orders.map((order) => {
        const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
        const Icon = config.icon;
        const currentStep = STATUS_STEPS.indexOf(order.status);

        return (
          <div key={order._id} className="card space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{order.orderNumber}</p>
                <p className="text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                <Icon size={14} />
                {config.label}
              </span>
            </div>

            {order.status !== 'pending' && order.status !== 'cancelled' && (
              <div className="flex items-center justify-between px-2">
                {STATUS_STEPS.map((step, idx) => {
                  const stepConfig = STATUS_CONFIG[step];
                  const StepIcon = stepConfig.icon;
                  const done = currentStep >= idx;
                  return (
                    <div key={step} className="flex flex-col items-center gap-1 flex-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        <StepIcon size={14} />
                      </div>
                      <span className="text-[9px] text-gray-500 text-center hidden sm:block">
                        {stepConfig.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-1 border-t border-gray-50 pt-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between font-bold border-t border-gray-50 pt-3">
              <span>Total (incl. tax)</span>
              <span>₹{order.total}</span>
            </div>

            {order.status === 'pending' && !order.confirmedAt && (
              <button
                onClick={() => handleConfirm(order._id)}
                className="btn-primary w-full"
                disabled={actionLoading === order._id}
              >
                {actionLoading === order._id ? 'Confirming...' : 'Confirm Order'}
              </button>
            )}

            {order.confirmedAt && order.paymentStatus !== 'paid' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Choose payment method:</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePayReception(order._id)}
                    className="btn-secondary flex-1 text-sm"
                    disabled={actionLoading === order._id}
                  >
                    Pay at Reception
                  </button>
                  {settings.onlinePaymentEnabled && (
                    <button
                      onClick={() => handlePayOnline(order)}
                      className="btn-primary flex-1 text-sm"
                      disabled={actionLoading === order._id}
                    >
                      Pay Online
                    </button>
                  )}
                </div>
              </div>
            )}

            {order.paymentStatus === 'paid' && (
              <p className="text-green-600 text-sm font-medium text-center">Payment completed</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ShoppingBagIcon() {
  return (
    <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  );
}
