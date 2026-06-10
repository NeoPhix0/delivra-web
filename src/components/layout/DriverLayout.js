import React from 'react';
import { motion } from 'framer-motion';
import DashboardShell from './DashboardShell';

const DriverLayout = ({ children, notificationCount = 0, onRefresh }) => {
  return (
    <DashboardShell notificationCount={notificationCount} onRefresh={onRefresh}>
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

export default DriverLayout;
