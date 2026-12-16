import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { indianHolidays2024 } from '../constants';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';

interface HolidayListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HolidayListModal: React.FC<HolidayListModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <CalendarDaysIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Indian Holidays 2024</h2>
        </div>
        
        <div className="max-h-80 overflow-y-auto pr-2 -mr-2 space-y-2">
          {indianHolidays2024.map((holiday, index) => (
            <div key={index} className="flex justify-between items-center p-2.5 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{holiday.name}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">{format(holiday.date, 'MMMM d')}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800"
        >
          Close
        </button>
      </motion.div>
    </motion.div>
  );
};

export default HolidayListModal;