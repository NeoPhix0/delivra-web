/**
 * NAVIGATION CONFIG — Route definitions, sidebar nav, and document.title metadata.
 * Used by SiteHeader, DashboardShell, and other layout components.
 */

import {
  FaTachometerAlt, FaUsers, FaBox, FaTags, FaNewspaper, FaCog,
  FaMapMarkerAlt, FaMoneyBillWave, FaChartBar, FaIdCard,
  FaPlus, FaClipboardList, FaBell, FaUser,
} from 'react-icons/fa';

/* ====================================================================
   SIDEBAR NAV — One section per role
   ==================================================================== */

export const SIDEBAR_NAV = {
  admin: [
    { label: 'Dashboard', icon: FaTachometerAlt, path: '/admin/dashboard' },
    { label: 'Users',     icon: FaUsers,         path: '/admin/users' },
    { label: 'Orders',    icon: FaBox,           path: '/admin/orders' },
    { label: 'Categories',icon: FaTags,          path: '/admin/categories' },
    { label: 'Blog',      icon: FaNewspaper,     path: '/admin/blog' },
    { label: 'Settings',  icon: FaCog,           path: '/admin/settings' },
  ],
  driver: [
    { label: 'Dashboard',       icon: FaTachometerAlt,  path: '/driver/dashboard' },
    { label: 'Requests',        icon: FaMapMarkerAlt,   path: '/driver/requests', badgeKey: 'requests' },
    { label: 'Earnings',        icon: FaMoneyBillWave,  path: '/driver/earnings' },
    { label: 'Statistics',      icon: FaChartBar,       path: '/driver/stats' },
    { label: 'My Profile',      icon: FaIdCard,         path: '/driver/profile' },
  ],
  client: [
    { label: 'Dashboard',       icon: FaTachometerAlt,  path: '/client/dashboard' },
    { label: 'Create Delivery', icon: FaPlus,           path: '/client/create-delivery' },
    { label: 'My Orders',       icon: FaClipboardList,  path: '/client/my-orders', badgeKey: 'orders' },
    { label: 'Notifications',   icon: FaBell,           path: '/client/notifications', badgeKey: 'notifications' },
    { label: 'My Profile',      icon: FaUser,           path: '/client/profile' },
  ],
};

/* ====================================================================
   ROUTE META — All routes (sidebar + contextual)
   Used for breadcrumbs, document.title and back button.
   ==================================================================== */

export const ROUTE_META = [
  // ── PUBLIC ──
  { path: '/',                      title: 'Home',              section: '' },
  { path: '/onboarding',            title: 'Onboarding',        section: '' },
  { path: '/welcome',               title: 'Welcome',           section: '' },
  { path: '/register',              title: 'Register',          section: '' },
  { path: '/login',                 title: 'Login',             section: '' },
  { path: '/blog',                  title: 'Blog',              section: '' },
  { path: '/docs',                  title: 'Documentation',     section: '' },
  { path: '/pricing',               title: 'Pricing',           section: '' },
  { path: '/contact',               title: 'Contact',           section: '' },
  { path: '/reviews',               title: 'Reviews',           section: '' },

  // ── ADMIN ──
  { path: '/admin/dashboard',       title: 'Dashboard',         section: 'Admin' },
  { path: '/admin/users',           title: 'Users',             section: 'Admin' },
  { path: '/admin/orders',          title: 'Orders',            section: 'Admin' },
  { path: '/admin/categories',      title: 'Categories',        section: 'Admin' },
  { path: '/admin/blog',            title: 'Blog',              section: 'Admin' },
  { path: '/admin/settings',        title: 'Settings',          section: 'Admin' },

  // ── DRIVER — Main pages ──
  { path: '/driver/dashboard',      title: 'Dashboard',         section: 'Driver' },
  { path: '/driver/requests',       title: 'Requests',          section: 'Driver' },
  { path: '/driver/earnings',       title: 'Earnings',          section: 'Driver' },
  { path: '/driver/stats',          title: 'Statistics',        section: 'Driver' },
  { path: '/driver/profile',        title: 'My Profile',        section: 'Driver' },
  {
    path: '/driver/active-delivery',
    title: 'Active Delivery',
    section: 'Driver',
    contextual: true,
  },

  // ── CLIENT — Main pages ──
  { path: '/client/dashboard',      title: 'Dashboard',         section: 'Client' },
  { path: '/client/create-delivery',title: 'Create Delivery',   section: 'Client' },
  { path: '/client/my-orders',      title: 'My Orders',         section: 'Client' },
  { path: '/client/notifications',  title: 'Notifications',     section: 'Client' },
  { path: '/client/profile',        title: 'My Profile',        section: 'Client' },
  {
    path: '/client/drivers',
    title: 'Available Drivers',
    section: 'Client',
    parentPath: '/client/dashboard',
    parentTitle: 'Dashboard',
  },
  {
    path: '/client/driver-profile',
    title: 'Driver Profile',
    section: 'Client',
    parentPath: '/client/drivers',
    parentTitle: 'Available Drivers',
  },
  {
    path: '/client/tracking',
    title: 'Delivery Tracking',
    section: 'Client',
    contextual: true,
  },
  {
    path: '/client/order-confirmation',
    title: 'Order Confirmation',
    section: 'Client',
    contextual: true,
  },
  {
    path: '/client/rating',
    title: 'Rate Delivery',
    section: 'Client',
    contextual: true,
  },
];

/* ====================================================================
   HELPERS
   ==================================================================== */

export const ROLE_LABEL = {
  admin: 'Admin',
  driver: 'Driver',
  client: 'Client',
};

export const ROLE_HOME = {
  admin: '/admin/dashboard',
  driver: '/driver/dashboard',
  client: '/client/dashboard',
};

/**
 * Find route metadata by path.
 */
export function getRouteMeta(pathname) {
  // Try exact match first
  const exact = ROUTE_META.find((r) => r.path === pathname);
  if (exact) return exact;

  // Try prefix match for parameterized routes (e.g. /client/tracking/xxx)
  const prefix = ROUTE_META.find((r) => r.contextual && pathname.startsWith(r.path));
  if (prefix) return prefix;

  // Fallback
  return null;
}

/**
 * Determine the back fallback for a contextual page.
 */
export function getBackFallback(pathname) {
  const meta = getRouteMeta(pathname);
  if (meta && meta.parentPath) {
    return meta.parentPath;
  }
  return null;
}