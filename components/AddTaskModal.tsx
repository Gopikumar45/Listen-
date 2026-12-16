import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { CATEGORIES } from '../constants';
import { TaskPriority } from '../types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (text: string, category: string, price?: number, quantity?: number, quantityUnit?: string, priority?: TaskPriority) => void;
  selectedDate: Date;
  defaultCategory?: string;
  defaultPriority?: TaskPriority;
}

const UNITS = ['unit', 'kg', 'g', 'L', 'ml', 'dozen', 'pack', 'pcs'];

const PRIORITIES: { id: TaskPriority; label: string; activeClass: string }[] = [
  { id: 'low', label: 'Low', activeClass: 'bg-slate-600 text-white dark:bg-slate-500' },
  { id: 'medium', label: 'Medium', activeClass: 'bg-amber-500 text-white' },
  { id: 'high', label: 'High', activeClass: 'bg-rose-500 text-white' },
];

const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onAdd, selectedDate, defaultCategory = CATEGORIES[0].id, defaultPriority = 'medium' }) => {
  const [text, setText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory);
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [quantityUnit, setQuantityUnit] = useState(UNITS[0]);

  useEffect(() => {
    setSelectedCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    setPriority(defaultPriority);
  }, [defaultPriority]);

  useEffect(() => {
    if (selectedCategory !== 'shopping') {
      setPrice('');
      setQuantity('1');
      setQuantityUnit(UNITS[0]);
    }
  }, [selectedCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      const priceValue = selectedCategory === 'shopping' && price ? parseFloat(price) : undefined;
      const quantityValue = selectedCategory === 'shopping' && quantity ? parseInt(quantity, 10) : undefined;
      onAdd(text.trim(), selectedCategory, priceValue, quantityValue, quantityUnit, priority);
      // Reset state for next time
      setText('');
      setSelectedCategory(defaultCategory);
      setPriority(defaultPriority);
      setPrice('');
      setQuantity('1');
      setQuantityUnit(UNITS[0]);
    }
  };
  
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
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Add New Task</h2>
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mb-4">
          For: {format(selectedDate, 'MMMM d, yyyy')}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="task-text" className="sr-only">Task description</label>
            <input
              id="task-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {CATEGORIES.map(category => (
              <button
                type="button"
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 px-2.5 py-1 text-xs rounded-md transition-colors ${
                  selectedCategory === category.id
                    ? `${category.color} ${category.textColor} font-semibold`
                    : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Priority</span>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`py-1.5 px-2.5 text-xs font-semibold rounded-lg transition-colors ${
                    priority === p.id
                      ? p.activeClass
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          
          {selectedCategory === 'shopping' && (
             <motion.div 
                initial={{ height: 0, opacity: 0 }} 
                animate={{ height: 'auto', opacity: 1 }} 
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="Price"
                    step="0.01" min="0"
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
                  />
                  <input
                    type="number"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    placeholder="Qty"
                    step="1" min="1"
                     className="w-16 px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
                  />
                  <select
                    value={quantityUnit}
                    onChange={e => setQuantityUnit(e.target.value)}
                    className="w-24 px-2 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                    aria-label="Quantity unit"
                  >
                    {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                  </select>
                </div>
              </motion.div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!text.trim()}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
              Add Task
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AddTaskModal;