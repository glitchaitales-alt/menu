import { useState, useEffect, useCallback } from 'react';
import { Receipt, CreditCard } from 'lucide-react';
import { orderAPI } from '../services/api';
import { connectSocket } from '../services/socket';

export default function BillPage() {
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBill = useCallback(async () => {
    try {
      const { data } = await orderAPI.getBill();
      setBill(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBill();
    const socket = connectSocket();
    socket.on('order:updated', fetchBill);
    socket.on('orders:refresh', fetchBill);
    return () => {
      socket.off('order:updated', fetchBill);
      socket.off('orders:refresh', fetchBill);
    };
  }, [fetchBill]);

  if (loading) return <div className="text-center py-12 text-gray-400">Loading bill...</div>;

  if (!bill || bill.orders.length === 0) {
    return (
      <div className="text-center py-16">
        <Receipt className="w-16 h-16 mx-auto text-gray-300" />
        <p className="text-gray-500 mt-4">No bill yet. Place and confirm orders first.</p>
      </div>
    );
  }

  const { summary, orders, allPaid, customerName, tableNumber } = bill;

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold text-gray-900">Your Bill</h2>

      <div className="card space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Customer</span>
          <span className="font-medium">{customerName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Table</span>
          <span className="font-medium">{tableNumber}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Date</span>
          <span className="font-medium">{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {orders.map((order) => (
        <div key={order._id} className="card">
          <p className="text-xs text-gray-400 mb-2">{order.orderNumber}</p>
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1">
              <span>{item.quantity}x {item.name}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      ))}

      <div className="card space-y-2 border-2 border-brand-100">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span>₹{summary.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">CGST (2.5%)</span>
          <span>₹{summary.cgst.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">SGST (2.5%)</span>
          <span>₹{summary.sgst.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg border-t border-gray-100 pt-3 mt-2">
          <span>Grand Total</span>
          <span className="text-brand-600">₹{summary.total.toFixed(2)}</span>
        </div>
      </div>

      <div className={`card flex items-center gap-3 ${allPaid ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
        <CreditCard className={allPaid ? 'text-green-600' : 'text-amber-600'} size={24} />
        <div>
          <p className={`font-semibold ${allPaid ? 'text-green-800' : 'text-amber-800'}`}>
            {allPaid ? 'All payments completed' : 'Payment pending'}
          </p>
          <p className="text-sm text-gray-600">
            {allPaid ? 'Thank you for dining with us!' : 'Complete payment from the Orders page'}
          </p>
        </div>
      </div>
    </div>
  );
}
