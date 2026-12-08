import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';
import ParcelCard from '../components/ParcelCard.jsx';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await apiFetch('/parcels/my', { token });
        if (!ignore) setParcels(data.data);
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (trackingId) => {
    setActionError('');
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;

    try {
      const data = await apiFetch(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      // update only that parcel from the response: no re-fetch
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.data : p)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message);
    }
  };

  // Full array stays in state; the filtered list is derived at render time
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div className="page">
      <div className="page-head">
        <h1>My parcels</h1>
        <label className="filter">
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading your parcels…</p>}
      {error && <p className="msg error">{error}</p>}
      {actionError && <p className="msg error">{actionError}</p>}

      {!loading && !error && visible.length === 0 && (
        <p>{parcels.length === 0 ? 'You have no parcels yet. Book one from "Book parcel".' : 'No parcels match this status.'}</p>
      )}

      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
