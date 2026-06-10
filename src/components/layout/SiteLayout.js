import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SiteHeader from '../common/SiteHeader';
import Footer from '../common/Footer';

const DASHBOARD_PREFIXES = ['/admin', '/driver', '/client'];

const isDashboard = (pathname) =>
  DASHBOARD_PREFIXES.some((p) => pathname.startsWith(p));

const SiteLayout = () => {
  const location = useLocation();
  const dashboard = isDashboard(location.pathname);

  return (
    <div className={dashboard ? '' : 'app-shell'}>
      {!dashboard && <SiteHeader />}
      <Outlet />
      {!dashboard && <Footer />}
    </div>
  );
};

export default SiteLayout;
