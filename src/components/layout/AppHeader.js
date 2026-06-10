import React from 'react';
import { Link } from 'react-router-dom';
import { FaTruck } from 'react-icons/fa';

const AppHeader = ({ isAuthenticated, userRole, userName }) => {
  return (
    <header style={styles.header}>
      <div style={styles.headerContent}>
        <Link to="/" style={styles.logo}>
          <FaTruck size={32} color="#FF6B35" />
          <span style={styles.logoText}>Delivra</span>
        </Link>
        
        <nav style={styles.nav}>
          {!isAuthenticated ? (
            <>
              <Link to="/login" style={styles.navLink}>Log in</Link>
              <Link to="/register" style={styles.navButton}>Sign up</Link>
            </>
          ) : (
            <>
              {userRole === 'client' && (
                <>
                  <Link to="/client" style={styles.navLink}>Dashboard</Link>
                  <Link to="/client/create-delivery" style={styles.navLink}>New delivery</Link>
                  <Link to="/client/my-orders" style={styles.navLink}>My orders</Link>
                </>
              )}
              {userRole === 'driver' && (
                <>
                  <Link to="/driver" style={styles.navLink}>Dashboard</Link>
                  <Link to="/driver/requests" style={styles.navLink}>Requests</Link>
                  <Link to="/driver/earnings" style={styles.navLink}>Earnings</Link>
                </>
              )}
              {userRole === 'admin' && (
                <>
                  <Link to="/admin" style={styles.navLink}>Dashboard</Link>
                  <Link to="/admin/users" style={styles.navLink}>Users</Link>
                  <Link to="/admin/orders" style={styles.navLink}>Orders</Link>
                </>
              )}
              <Link to={`/${userRole}/profile`} style={styles.navLink}>
                {userName || 'My profile'}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

const styles = {
  header: {
    background: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none'
  },
  logoText: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#1E293B'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  navLink: {
    textDecoration: 'none',
    color: '#64748B',
    fontSize: '16px',
    fontWeight: '500',
    transition: 'color 0.3s'
  },
  navButton: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    textDecoration: 'none',
    padding: '12px 24px',
    borderRadius: '30px',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'transform 0.3s, box-shadow 0.3s'
  }
};

export default AppHeader;
