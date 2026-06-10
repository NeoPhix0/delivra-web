import React from 'react';
import { motion } from 'framer-motion';
import DashboardShell from './DashboardShell';

const AdminLayout = ({ children, onRefresh }) => {
  return (
    <DashboardShell onRefresh={onRefresh}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {children}
      </motion.div>
    </DashboardShell>
  );
};

export default AdminLayout;
