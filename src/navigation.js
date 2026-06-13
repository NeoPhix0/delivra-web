/**
 * navigation.js — Single source of truth for all Delivra navigation.
 *
 * Imported by:
 *   - DashboardSidebar  (sidebar items)
 *   - DashboardShell    (breadcrumbs + document.title + back button)
 *   - SiteHeader        (public role navigation)
 *   - BottomNav         (mobile navigation)
 *
 * Rules:
 *   - Items with `contextual: true` are NOT shown in the sidebar
 *     but ARE in ROUTE_META for breadcrumbs / document.title.
 *   - The sidebar displays only non-contextual items.
 */

import {
  FaTachometerAlt, FaUsers, FaBox, FaTags, FaNewspaper, FaCog,
  FaMapMarkerAlt, FaMoneyBillWave, FaChartBar, FaUser,
  FaPlus, FaClipboardList, FaBell,
  FaIdCard,
} from 'react-icons/fa';

/* ====================================================================
   SIDEBAR — Items per role (only appear in sidebar)
   ==================================================================== */

export const NAV = {
  admin: [
    { label: 'Dashboard', icon: FaTachometerAlt, path: '/admin/dashboard' },
    { label: 'Users',   icon: FaUsers,         path: '/admin/users' },
    { label: 'Orders',      icon: FaBox,           path: '/admin/orders' },
    { label: 'Categories',     icon: FaTags,          path: '/admin/categories' },
    { label: 'Blog',           icon: FaNewspaper,     path: '/admin/blog' },
    { label: 'Notifications', icon: FaBell,          path: '/admin/notifications', badgeKey: 'notifications' },
    { label: 'Settings',     icon: FaCog,           path: '/admin/settings' },
  ],
  driver: [
    { label: 'Dashboard', icon: FaTachometerAlt,  path: '/driver/dashboard' },
    { label: 'Requests',        icon: FaMapMarkerAlt,   path: '/driver/requests', badgeKey: 'requests' },
    { label: 'Earnings',       icon: FaMoneyBillWave,  path: '/driver/earnings' },
    { label: 'Statistics',    icon: FaChartBar,       path: '/driver/stats' },
    { label: 'My Profile',      icon: FaIdCard,         path: '/driver/profile' },
  ],
  client: [
    { label: 'Dashboard',   icon: FaTachometerAlt,  path: '/client/dashboard' },
    { label: 'Create Delivery', icon: FaPlus,          path: '/client/create-delivery' },
    { label: 'My Orders',     icon: FaClipboardList,  path: '/client/my-orders', badgeKey: 'orders' },
    { label: 'Notifications',     icon: FaBell,           path: '/client/notifications', badgeKey: 'notifications' },
    { label: 'My Profile',        icon: FaUser,           path: '/client/profile' },
  ],
};

/* ====================================================================
   ROUTE META — All routes (sidebar + contextual)
   Used for breadcrumbs, document.title and back button.
   ==================================================================== */

export const ROUTE_META = [
  // ── ADMIN ──────────────────────────────────────────────────────────
  { path: '/admin/dashboard',            title: 'Dashboard',     section: 'Admin' },
  { path: '/admin/users',                title: 'Users',        section: 'Admin' },
  { path: '/admin/orders',               title: 'Orders',           section: 'Admin' },
  { path: '/admin/categories',           title: 'Categories',          section: 'Admin' },
  { path: '/admin/blog',                 title: 'Blog',                section: 'Admin' },
  { path: '/admin/settings',             title: 'Settings',          section: 'Admin' },

  // ── DRIVER — Main pages ─────────────────────────────────────
  { path: '/driver/dashboard',           title: 'Dashboard',     section: 'Driver' },
  { path: '/driver/requests',            title: 'Requests',            section: 'Driver' },
  { path: '/driver/earnings',            title: 'Earnings',           section: 'Driver' },
  { path: '/driver/stats',               title: 'Statistics',        section: 'Driver' },
  { path: '/driver/profile',             title: 'My Profile',          section: 'Driver' },

  // ── DRIVER — Contextual pages ───────────────────────────────────
  {
    path: '/driver/active-delivery',
    title: 'Active Delivery',
    section: 'Driver',
    contextual: true,
    parentPath: '/driver/requests',
    parentTitle: 'Requests',
  },

  // ── CLIENT — Main pages ─────────────────────────────────────
  { path: '/client/dashboard',           title: 'Dashboard',     section: 'Client' },
  { path: '/client/create-delivery',     title: 'Create Delivery', section: 'Client' },
  { path: '/client/my-orders',           title: 'My Orders',       section: 'Client' },
  { path: '/client/notifications',       title: 'Notifications',       section: 'Client' },
  { path: '/client/profile',             title: 'My Profile',          section: 'Client' },

  // ── CLIENT — Contextual pages ───────────────────────────────────
  {
    path: '/client/tracking',
    title: 'Delivery Tracking',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'My Orders',
  },
  {
    path: '/client/rating',
    title: 'Rating',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'My Orders',
  },
  {
    path: '/client/order-confirmation',
    title: 'Order Confirmation',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'My Orders',
  },
  {
    path: '/client/drivers',
    title: 'Available Drivers',
    section: 'Client',
    contextual: true,
    parentPath: '/client/dashboard',
    parentTitle: 'Dashboard',
  },
  {
    path: '/client/driver-profile',
    title: 'Driver Profile',
    section: 'Client',
    contextual: true,
    parentPath: '/client/drivers',
    parentTitle: 'Available Drivers',
  },
];

/* ====================================================================
   UTILITY CONSTANTS
   ==================================================================== */

export const ROLE_HOME = {
  admin: '/admin/dashboard',
  driver: '/driver/dashboard',
  client: '/client/dashboard',
};

export const ROLE_LABEL = {
  admin: 'Administrator',
  driver: 'Driver',
  client: 'Client',
};

/* ====================================================================
   HELPERS
   ==================================================================== */

/**
 * Resolves ROUTE_META for a given path.
 * Exact match first, then prefix match (longest first).
 */
export const resolveRouteMeta = (pathname) => {
  const exact = ROUTE_META.find((m) => m.path === pathname);
  if (exact) return exact;

  const partial = ROUTE_META
    .filter((m) => pathname.startsWith(m.path + '/'))
    .sort((a, b) => b.path.length - a.path.length)[0];

  return partial || null;
};

/**
 * Builds breadcrumbs for a given path.
 *
 * Example for /client/tracking/123 :
 *   [{ label: 'Dashboard', path: '/client/dashboard' },
 *    { label: 'My Orders', path: '/client/my-orders' },
 *    { label: 'Delivery Tracking' }]
 */
export const buildBreadcrumbs = (pathname, role) => {
  const meta = resolveRouteMeta(pathname);
  const homePath = ROLE_HOME[role] || '/welcome';
  const crumbs = [{ label: 'Dashboard', path: homePath }];

  if (meta) {
    if (meta.parentPath && meta.parentTitle) {
      if (meta.parentPath !== homePath) {
        crumbs.push({ label: meta.parentTitle, path: meta.parentPath });
      }
    }
    crumbs.push({ label: meta.title });
  }

  return crumbs;
};

/**
 * Determines the back fallback for a contextual page.
 * Returns the parentPath defined in ROUTE_META, or null.
 */
export const getContextualBackPath = (pathname) => {
  const meta = resolveRouteMeta(pathname);
  return meta?.parentPath || null;
};