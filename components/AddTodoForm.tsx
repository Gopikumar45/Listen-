import React, { useState, useRef, useEffect } from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { CATEGORIES } from '../constants';
import { DayPicker } from 'react-day-picker';
import { AnimatePresence, motion } from 'framer-motion';
import { format } from 'date-fns';
import { TaskPriority } from '../types';


interface AddTodoFormProps {
  onAdd: (text: string, category: string, dueDate: number | null, reminderAt: number | null, price?: number, quantity?: number, quantityUnit?: string, priority?: TaskPriority) => void;
  defaultCategory?: string;
  defaultPriority?: TaskPriority;
}

const UNITS = ['unit', 'kg', 'g', 'L', 'ml', 'dozen', 'pack', 'pcs'];

const PRIORITY_CYCLE: TaskPriority[] = ['low', 'medium', 'high'];
const PRIORITY_STYLES: Record<TaskPriority, { label: string; classes: string }> = {
  low: { label: 'Low', classes: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300' },
  medium: { label: 'Med', classes: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300' },
  high: { label: 'High', classes: 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300' },
};

export const AddTodoForm: React.FC<AddTodoFormProps> = ({ onAdd, defaultCategory = CATEGORIES[0].id, defaultPriority = 'medium' }) => {
  const [text, setText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory);
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [time, setTime] = useState('');
  const [isDatePickerOpen, setDatePickerOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [quantityUnit, setQuantityUnit] = useState(UNITS[0]);
  const datePickerRef = useRef<HTMLDivElement>(null);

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
      let reminderTimestamp: number | null = null;
      if (dueDate && time) {
        const [hours, minutes] = time.split(':').map(Number);
        const reminderDate = new Date(dueDate);
        reminderDate.setHours(hours, minutes, 0, 0);
        reminderTimestamp = reminderDate.getTime();
      }
      
      const priceValue = selectedCategory === 'shopping' && price ? parseFloat(price) : undefined;
      const quantityValue = selectedCategory === 'shopping' && quantity ? parseInt(quantity, 10) : undefined;

      onAdd(text.trim(), selectedCategory, dueDate ? dueDate.getTime() : null, reminderTimestamp, priceValue, quantityValue, quantityUnit, priority);

      setText('');
      setDueDate(undefined);
      setTime('');
      setPrice('');
      setQuantity('1');
      setQuantityUnit(UNITS[0]);
      setSelectedCategory(defaultCategory);
      setPriority(defaultPriority);
    }
  };

  const cyclePriority = () => {
    const nextIndex = (PRIORITY_CYCLE.indexOf(priority) + 1) % PRIORITY_CYCLE.length;
    setPriority(PRIORITY_CYCLE[nextIndex]);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setDatePickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="sticky bottom-20 left-0 right-0 z-10 p-4 sm:px-6">
      <div className="relative">
        <AnimatePresence>
          {isDatePickerOpen && (
            <motion.div
              ref={datePickerRef}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-full mb-2 w-full flex justify-center"
            >
              <div className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 p-2 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700">
                <DayPicker
                  mode="single"
                  selected={dueDate}
                  onSelect={(date) => {
                    setDueDate(date);
                    setDatePickerOpen(false);
                  }}
                  className="!m-0"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form 
          onSubmit={handleSubmit} 
          className="bg-white dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-2xl p-2 border border-slate-200 dark:border-slate-700"
        >
          <div className="flex items-center gap-2 mb-2 -mx-2 px-2 overflow-x-auto pb-2">
            {CATEGORIES.map(category => (
              <button
                type="button"
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 px-2.5 py-1 text-sm rounded-md transition-colors ${
                  selectedCategory === category.id
                    ? `${category.color} ${category.textColor} font-semibold`
                    : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
           <AnimatePresence>
            {selectedCategory === 'shopping' && (
              <motion.div 
                initial={{ height: 0, opacity: 0, marginBottom: 0 }} 
                animate={{ height: 'auto', opacity: 1, marginBottom: '0.5rem' }} 
                exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                className="overflow-hidden px-2"
              >
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="number"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="Price"
                    step="0.01"
                    min="0"
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
                  />
                  <input
                    type="number"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    placeholder="Qty"
                    step="1"
                    min="1"
                     className="w-24 sm:w-16 px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
                  />
                  <select
                    value={quantityUnit}
                    onChange={e => setQuantityUnit(e.target.value)}
                    className="flex-1 sm:w-24 px-2 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                    aria-label="Quantity unit"
                  >
                    {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 w-full px-4 py-3 bg-transparent dark:bg-transparent text-slate-800 dark:text-slate-100 border-none focus:ring-0 focus:outline-none transition dark:placeholder-slate-400"
              aria-label="New task input"
            />
            <button
              type="button"
              onClick={cyclePriority}
              className={`flex-shrink-0 h-11 px-3 flex items-center justify-center rounded-full text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 ${PRIORITY_STYLES[priority].classes}`}
              aria-label={`Priority: ${PRIORITY_STYLES[priority].label}. Tap to change`}
              title="Tap to change priority"
            >
              {PRIORITY_STYLES[priority].label}
            </button>
            <button
              type="button"
              onClick={() => setDatePickerOpen(!isDatePickerOpen)}
              className="flex-shrink-0 w-11 h-11 flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 transition-colors"
              aria-label="Select due date"
            >
              <CalendarIcon className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {dueDate && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 'auto', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0 overflow-hidden"
                >
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="h-11 px-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 transition-colors"
                    aria-label="Set reminder time"
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="submit"
              className="flex-shrink-0 w-11 h-11 flex items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 transition-transform active:scale-95 disabled:bg-indigo-400 disabled:cursor-not-allowed"
              aria-label="Add new task"
              disabled={!text.trim()}
            >
              <PlusIcon className="w-6 h-6" />
            </button>
          </div>
            {dueDate && (
              <div className="px-4 pt-2 pb-1 text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  Due:
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {format(dueDate, "MMMM d, yyyy")}
                  </span>
                   <button 
                      type="button" 
                      onClick={() => {
                        setDueDate(undefined);
                        setTime('');
                      }}
                      className="text-xs text-rose-500 hover:underline"
                    >
                      (Clear)
                   </button>
              </div>
            )}
        </form>
      </div>
    </div>
  );
};