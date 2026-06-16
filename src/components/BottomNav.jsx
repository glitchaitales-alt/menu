import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Receipt, ShoppingBag, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navItems = [
  { to: '/browse', icon: BookOpen, label: 'Menu' },
  { to: '/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/bill', icon: Receipt, label: 'Bill' },
];

export default function BottomNav() {
  const { logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div className="max-w-lg mx-auto px-2 py-2 flex items-center justify-around">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors relative ${
                isActive ? 'text-brand-600 bg-brand-50' : 'text-gray-500 hover:text-gray-700'
              }`
            }
          >
            <Icon size={22} />
            <span className="text-[10px] font-medium">{label}</span>
            {to === '/browse' && cartCount > 0 && (
              <span className="absolute -top-0.5 right-1 bg-brand-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-gray-500 hover:text-red-600 transition-colors"
        >
          <LogOut size={22} />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}
