import React from 'react';
import { UpiIcon } from './icons/UpiIcon';

interface ShoppingTotalProps {
  total: number;
}

const ShoppingTotal: React.FC<ShoppingTotalProps> = ({ total }) => {

  const handlePayment = () => {
    // This creates a universal UPI link that should open the user's preferred UPI app.
    const payeeVpa = '6398865477-2@ybl';
    const payeeName = 'Liston Store';
    const transactionNote = 'Payment for your shopping list';
    const amount = total.toFixed(2);

    // Using encodeURIComponent to safely handle special characters in names/notes
    const upiUrl = `upi://pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;

    // This will attempt to open a UPI app.
    // If no app is installed, it may not work, which is expected behavior for web-based UPI payments.
    window.location.href = upiUrl;
  };

  return (
    <button
      onClick={handlePayment}
      className="w-full p-3 my-4 bg-indigo-50 dark:bg-slate-800 rounded-lg flex items-center justify-center gap-3 border border-indigo-100 dark:border-slate-700 hover:bg-indigo-100 dark:hover:bg-slate-700/80 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 cursor-pointer"
      aria-label={`Pay total amount of ${total.toFixed(2)} with UPI`}
    >
      <UpiIcon className="w-12 h-auto" />
      <p className="text-md font-semibold text-indigo-800 dark:text-indigo-200">
        Pay with UPI: <span className="text-lg">₹{total.toFixed(2)}</span>
      </p>
    </button>
  );
};

export default ShoppingTotal;