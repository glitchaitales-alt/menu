import { useState, useEffect, useCallback } from 'react';
import { Search, Leaf, Drumstick, Plus, Minus, ShoppingCart } from 'lucide-react';
import { menuAPI, orderAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function BrowsePage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [vegFilter, setVegFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState('');

  const { cart, addToCart, updateQuantity, removeFromCart, cartTotal, cartCount, clearCart } = useCart();
  const { settings } = useAuth();

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search: search || undefined };
      if (vegFilter === 'veg') params.isVeg = 'true';
      if (vegFilter === 'nonveg') params.isVeg = 'false';
      const { data } = await menuAPI.getItems(params);
      setItems(data.items);
    } catch {
      setMessage('Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [search, vegFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchItems, 300);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    setMessage('');
    try {
      const { data } = await orderAPI.createOrder(
        cart.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity }))
      );
      clearCart();
      setShowCart(false);
      setMessage(`Order ${data.order.orderNumber} placed! Confirm it from Orders page.`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          className="input-field pl-10"
          placeholder="Search menu items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'veg', label: 'Veg', icon: Leaf },
          { key: 'nonveg', label: 'Non-Veg', icon: Drumstick },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setVegFilter(key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              vegFilter === key
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {Icon && <Icon size={14} />}
            {label}
          </button>
        ))}
      </div>

      {message && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading menu...</div>
      ) : (
        Object.entries(grouped).map(([category, catItems]) => (
          <section key={category}>
            <h2 className="font-display text-lg font-semibold text-gray-800 mb-3">{category}</h2>
            <div className="space-y-3">
              {catItems.map((item) => (
                <div key={item._id} className="card flex gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <span className={`mt-1 w-3 h-3 rounded-sm border-2 flex-shrink-0 ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                        <span className={`block w-full h-full rounded-sm ${item.isVeg ? 'bg-green-600' : 'bg-red-600'} scale-50`} />
                      </span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        {item.description && (
                          <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{item.description}</p>
                        )}
                        <p className="text-brand-600 font-bold mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="self-center bg-brand-600 hover:bg-brand-700 text-white p-2.5 rounded-xl transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))
      )}

      {cartCount > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 bg-brand-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-medium hover:bg-brand-700 transition-colors max-w-[calc(100%-2rem)]"
        >
          <ShoppingCart size={20} />
          View Cart ({cartCount}) · ₹{cartTotal}
        </button>
      )}

      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-display text-xl font-semibold">Your Cart</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map((item) => (
                <div key={item.menuItemId} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-sm text-gray-500">₹{item.price} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-6 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <p className="font-semibold w-16 text-right">₹{item.price * item.quantity}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100 space-y-3">
              <div className="flex justify-between font-bold text-lg">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>
              <button onClick={handlePlaceOrder} className="btn-primary w-full" disabled={placing}>
                {placing ? 'Placing Order...' : 'Place Order'}
              </button>
              <button onClick={() => setShowCart(false)} className="btn-secondary w-full">
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
