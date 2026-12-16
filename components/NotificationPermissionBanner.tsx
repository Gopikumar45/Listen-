import React from 'react';
import { BellIcon } from './icons/BellIcon';
import { motion } from 'framer-motion';

interface NotificationPermissionBannerProps {
  onGrant: () => void;
}

const NotificationPermissionBanner: React.FC<NotificationPermissionBannerProps> = ({ onGrant }) => {
  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -100, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="bg-indigo-50 dark:bg-slate-800 p-3 sm:p-4 border-b border-indigo-200 dark:border-slate-700"
    >
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <div className="flex items-center gap-3">
          <BellIcon className="w-6 h-6 text-indigo-500" />
          <p className="text-sm font-medium text-indigo-800 dark:text-indigo-200">
            Enable notifications to get task reminders.
          </p>
        </div>
        <button
          onClick={onGrant}
          className="px-3 py-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-300 bg-white dark:bg-slate-700 rounded-md shadow-sm hover:bg-indigo-50 dark:hover:bg-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800"
        >
          Enable
        </button>
      </div>
    </motion.div>
  );
};

export default NotificationPermissionBanner;