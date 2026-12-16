import React from 'react';
import { motion } from 'framer-motion';
import { SuccessIcon } from './icons/SuccessIcon';

interface PaymentSuccessModalProps {
  total: number;
  onClose: () => void;
}

const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({ total, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose} // Close on backdrop click
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-sm mx-4 p-6 flex flex-col items-center text-center"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <SuccessIcon className="w-16 h-16 text-emerald-500 mb-4" />
        <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
          Payment Successful!
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          You have successfully paid <span className="font-bold">₹{total.toFixed(2)}</span>.
        </p>
        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800"
        >
          DONE
        </button>
      </motion.div>
    </motion.div>
  );
};

export default PaymentSuccessModal;