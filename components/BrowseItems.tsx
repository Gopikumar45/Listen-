import React from 'react';
import { motion } from 'framer-motion';
// FIX: Changed SUGGESTED_PRODUCTS to PRODUCTS as it is not exported from constants.
import { PRODUCTS } from '../constants';
import { PlusIcon } from './icons/PlusIcon';

interface BrowseItemsProps {
  onAddItem: (name: string, price: number) => void;
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const BrowseItems: React.FC<BrowseItemsProps> = ({ onAddItem }) => {
  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">
        Browse Items
      </h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {/* FIX: Changed SUGGESTED_PRODUCTS to PRODUCTS. */}
        {PRODUCTS.map(product => {
          const Icon = product.icon;
          const price = product.dealPrice || product.price;
          return (
            <motion.button
              key={product.id}
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onAddItem(product.name, price)}
              className="group relative bg-slate-100 dark:bg-slate-800 p-3 rounded-lg flex flex-col items-center text-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 transition-all"
            >
              <Icon className="w-8 h-8 mb-2 text-slate-500 dark:text-slate-400" />
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{product.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">₹{price.toFixed(2)}</p>
               <div className="absolute top-1 right-1 w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all duration-200">
                   <PlusIcon className="w-4 h-4" />
               </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default BrowseItems;