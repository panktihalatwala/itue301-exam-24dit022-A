import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';
import { calculateCharge } from '../charge.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedId, setBookedId] = useState('');

  useEffect(() => {
    let ignore = false;
    apiFetch('/hubs')
      .then((data) => {
        if (!ignore) setHubs(data.data);
      })
      .catch(() => {
        if (!ignore) setError('Unable to load hubs. Please try again.');
      })
      .finally(() => {
        if (!ignore) setHubsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render: NOT stored in its own state
  const weight = parseFloat(weightKg);
  const estimate = Number.isFinite(weight) && weight > 0 ? calculateCharge(weight, serviceType) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedId('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: weight, serviceType },
      });
      setBookedId(data.data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page narrow">
      <h1>Book a parcel</h1>

      {hubsLoading ? (
        <p>Loading hubs…</p>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <label>
            Origin hub
            <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} ({h.city}){h.isOperational ? '' : ' - not operational'}
                </option>
              ))}
            </select>
          </label>

          <label>
            Destination city
            <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
          </label>

          <label>
            Weight (kg)
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>

          <label>
            Service type
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>

          <p className="estimate">Estimated charge: ₹{estimate}</p>

          {error && <p className="msg error">{error}</p>}
          {bookedId && <p className="msg ok">Parcel booked. Your tracking ID is <strong>{bookedId}</strong></p>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Booking…' : 'Book parcel'}
          </button>
        </form>
      )}
    </div>
  );
}
