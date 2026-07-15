import { useAuth } from '../../context/AuthContext';
import ExportButton from '../ExportButton';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-brand">
          <span className="navbar-dot" />
          <span className="navbar-title">pulse.track</span>
        </div>
        <div className="navbar-actions">
          <ExportButton />
          {user && (
            <div className="navbar-user">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="navbar-avatar" />
              ) : (
                <div className="navbar-avatar navbar-avatar-fallback">
                  {user.name?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              <span className="navbar-username">{user.name}</span>
              <button className="btn btn-secondary" onClick={logout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
