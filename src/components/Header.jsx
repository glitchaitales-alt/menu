import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { session, settings } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {settings.cafeLogoUrl ? (
            <img src={settings.cafeLogoUrl} alt="Logo" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-display text-lg">
              {settings.cafeName?.charAt(0) || 'C'}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold text-gray-900 truncate">
              {settings.cafeName}
            </h1>
            <p className="text-xs text-gray-500">Digital Menu</p>
          </div>
        </div>
        <div className="flex-shrink-0 bg-brand-100 text-brand-800 px-3 py-1.5 rounded-full text-sm font-semibold">
          Table {session?.tableNumber}
        </div>
      </div>
    </header>
  );
}
