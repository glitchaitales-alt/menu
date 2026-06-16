import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const tableFromQr = searchParams.get('table') || '';
  const tableClosed = searchParams.get('closed') === '1';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tableNumber, setTableNumber] = useState(tableFromQr);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTableChange, setShowTableChange] = useState(false);
  const [requestedTable, setRequestedTable] = useState('');
  const [wrongTableInfo, setWrongTableInfo] = useState(null);

  const { login, settings } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login({ name, phone, tableNumber: parseInt(tableNumber, 10) });
      navigate('/browse');
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      const code = err.response?.data?.code;
      if (code === 'WRONG_TABLE') {
        setWrongTableInfo(err.response.data);
        setShowTableChange(true);
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChangeRequest = async () => {
    setError('');
    setLoading(true);
    try {
      await authAPI.requestTableChange(parseInt(requestedTable, 10));
      setError('');
      alert('Table change request submitted. Please wait for admin approval.');
      setShowTableChange(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {settings.cafeLogoUrl ? (
            <img src={settings.cafeLogoUrl} alt="Logo" className="w-20 h-20 rounded-full mx-auto mb-4 object-cover shadow-lg" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-brand-600 mx-auto mb-4 flex items-center justify-center text-white font-display text-3xl shadow-lg">
              {settings.cafeName?.charAt(0) || 'C'}
            </div>
          )}
          <h1 className="font-display text-3xl font-bold text-gray-900">{settings.cafeName}</h1>
          <p className="text-gray-500 mt-2">Welcome! Enter your details to start ordering</p>
        </div>

        {tableClosed && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
            Your previous table session was closed. Scan the QR code at your new table to continue.
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
            <input
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              className="input-field"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="9876543210"
              inputMode="numeric"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Table Number</label>
            <input
              className="input-field"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="1"
              inputMode="numeric"
              required
              readOnly={!!tableFromQr}
            />
          </div>

          {error && !showTableChange && (
            <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">{error}</p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Start Ordering'}
          </button>

          <p className="text-xs text-gray-400 text-center">
            Session stays active for 6 hours. Re-login with same phone to continue your order.
          </p>
        </form>

        {showTableChange && wrongTableInfo && (
          <div className="card mt-4 space-y-3">
            <p className="text-sm text-gray-700">
              You have an active session at Table {wrongTableInfo.currentTableNumber}.
              Request admin approval to switch tables.
            </p>
            <input
              className="input-field"
              value={requestedTable}
              onChange={(e) => setRequestedTable(e.target.value.replace(/\D/g, ''))}
              placeholder="New table number"
            />
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button onClick={handleTableChangeRequest} className="btn-primary w-full" disabled={loading}>
              Request Table Change
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
