import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">SwiftParcel</Link>
      <div className="nav-links">
        {token && <Link to="/book">Book parcel</Link>}
        {token && <Link to="/my-parcels">My parcels</Link>}
        {token && role === 'agent' && <Link to="/agent">Agent panel</Link>}
        {!token && <Link to="/">Log in</Link>}
        {token && (
          <>
            <span className="who">{customer && customer.name}</span>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        )}
      </div>
    </nav>
  );
}
