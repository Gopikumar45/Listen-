import React, { useState, useRef, useEffect } from 'react';
import { Todo, TaskPriority } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { CheckIcon } from './icons/CheckIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { BellIcon } from './icons/BellIcon';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { GoogleCalendarIcon } from './icons/GoogleCalendarIcon';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES } from '../constants';
import { format } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import { celebrateTaskCompletion } from '../utils/celebration';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: () => void;
  onAddSubtask: (text: string, parentId: string) => void;
  onUpdateDueDate: (id: string, dueDate: number | null) => void;
  onUpdatePriority?: (id: string, priority: TaskPriority) => void;
  soundEnabled?: boolean;
  confettiEnabled?: boolean;
  isSubtask: boolean;
}

const PRIORITY_CYCLE: TaskPriority[] = ['low', 'medium', 'high'];
const PRIORITY_BADGES: Record<TaskPriority, { label: string; classes: string }> = {
  low: { label: 'Low', classes: 'bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300' },
  medium: { label: 'Medium', classes: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300' },
  high: { label: 'High', classes: 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300' },
};

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onAddSubtask,
  onUpdateDueDate,
  onUpdatePriority,
  soundEnabled = true,
  confettiEnabled = true,
  isSubtask,
}) => {
  const category = CATEGORIES.find(c => c.id === todo.category);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [subtaskText, setSubtaskText] = useState('');
  const subtaskInputRef = useRef<HTMLInputElement>(null);
  const [isEditingDueDate, setIsEditingDueDate] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const checkboxRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isAddingSubtask) {
      subtaskInputRef.current?.focus();
    }
  }, [isAddingSubtask]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsEditingDueDate(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSubtaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subtaskText.trim()) {
      onAddSubtask(subtaskText.trim(), todo.id);
      setSubtaskText('');
      setIsAddingSubtask(false);
    }
  };

  const handleAddToGoogleCalendar = () => {
    if (!todo.dueDate) return;

    const startDate = new Date(todo.dueDate);
    // Format for all-day event is YYYYMMDD
    const formattedStartDate = format(startDate, 'yyyyMMdd');
    
    // Google Calendar URL for an all-day event
    const url = new URL('https://www.google.com/calendar/render');
    url.searchParams.append('action', 'TEMPLATE');
    url.searchParams.append('text', todo.text);
    url.searchParams.append('dates', `${formattedStartDate}/${formattedStartDate}`);
    url.searchParams.append('details', `Task from Liston App.\nCategory: ${todo.category}`);
    
    window.open(url.toString(), '_blank');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, transition: { duration: 0.2 } }}
      className={`relative ${isSubtask ? 'ml-8' : ''}`}
    >
      <AnimatePresence>
        <motion.div
            key={`bg-${todo.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-rose-500 dark:bg-rose-600 rounded-xl flex items-center justify-end px-6"
        >
            <TrashIcon className="w-6 h-6 text-white" />
        </motion.div>
      </AnimatePresence>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -100) {
            onDelete();
          }
        }}
        className={`
          relative flex items-start p-4 rounded-xl shadow-md border border-slate-100 dark:border-slate-800 cursor-grab
          transition-colors duration-300
          ${todo.completed 
              ? 'bg-white/60 dark:bg-slate-800/50' 
              : 'bg-white dark:bg-slate-800'
          }
        `}
      >
        <motion.button
          ref={checkboxRef}
          onClick={() => {
            if (!todo.completed) {
              celebrateTaskCompletion(checkboxRef.current, {
                sound: soundEnabled,
                confetti: confettiEnabled,
              });
            }
            onToggle(todo.id);
          }}
          whileTap={{ scale: 0.9 }}
          className={`
            flex-shrink-0 mt-0.5 flex items-center justify-center w-6 h-6 rounded-full border-2 
            transition-all duration-200 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500
            dark:focus:ring-offset-slate-900
            ${todo.completed 
              ? 'bg-indigo-600 border-indigo-600' 
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
            }
          `}
          aria-label={todo.completed ? "Mark task as incomplete" : "Mark task as complete"}
        >
          <CheckIcon 
            className={`
              w-4 h-4 text-white
              transition-transform duration-200 ease-in-out
              ${todo.completed ? 'scale-100' : 'scale-0'}
            `}
          />
        </motion.button>

        <div className="ml-4 flex-1">
            <div className="relative">
                <motion.span
                    animate={{ opacity: todo.completed ? 0.6 : 1 }}
                    transition={{ duration: 0.3 }}
                    className={`
                    text-slate-700 dark:text-slate-300
                    ${todo.completed ? 'text-slate-400 dark:text-slate-500' : ''}
                    `}
                >
                    {todo.text}
                </motion.span>
                <AnimatePresence>
                {todo.completed && (
                    <motion.div
                        className="absolute top-[55%] left-0 w-full h-[1.5px] bg-slate-400 dark:bg-slate-500"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        exit={{ scaleX: 0 }}
                        transition={{ duration: 0.3, ease: [0.6, 0.05, -0.01, 0.9] }}
                        style={{ originX: 0 }}
                    />
                )}
                </AnimatePresence>
            </div>
            {!isSubtask && (
              <>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-1.5 mt-1.5">
                    {category && (
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${category.color} ${category.textColor}`}>
                            {category.name}
                        </span>
                    )}
                    {(() => {
                      const currentPriority: TaskPriority = todo.priority || 'medium';
                      const badge = PRIORITY_BADGES[currentPriority];
                      const nextPriority = PRIORITY_CYCLE[(PRIORITY_CYCLE.indexOf(currentPriority) + 1) % PRIORITY_CYCLE.length];
                      return onUpdatePriority && !todo.completed ? (
                        <button
                          type="button"
                          onClick={() => onUpdatePriority(todo.id, nextPriority)}
                          className={`px-2 py-0.5 text-xs font-semibold rounded-full transition-opacity hover:opacity-80 ${badge.classes}`}
                          title="Tap to change priority"
                          aria-label={`Priority ${badge.label}, tap to change`}
                        >
                          {badge.label}
                        </button>
                      ) : (
                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${badge.classes}`}>
                          {badge.label}
                        </span>
                      );
                    })()}
                    {todo.dueDate && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <CalendarIcon className="w-3.5 h-3.5" />
                            <span>{format(new Date(todo.dueDate), 'MMM d')}</span>
                        </div>
                    )}
                    {todo.reminderAt && !todo.completed && (
                        <div className={`flex items-center gap-1.5 text-xs ${todo.reminderSent ? 'text-slate-400 dark:text-slate-500' : 'text-slate-500 dark:text-slate-400'}`}>
                            <BellIcon className="w-3.5 h-3.5" />
                            <span>{format(new Date(todo.reminderAt), 'p')}</span>
                        </div>
                    )}
                </div>
                {todo.category === 'shopping' && typeof todo.price === 'number' && typeof todo.quantity === 'number' && (
                  <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center flex-wrap gap-x-3 gap-y-1 border-t border-slate-100 dark:border-slate-700 pt-2">
                      <span>Qty: <span className="font-semibold">{todo.quantity}{todo.quantityUnit ? ` ${todo.quantityUnit}`: ''}</span></span>
                      <span>@ <span className="font-semibold">₹{todo.price.toFixed(2)}</span>/ea</span>
                      <span className="font-bold text-slate-600 dark:text-slate-300">Total: ₹{(todo.quantity * todo.price).toFixed(2)}</span>
                  </div>
                )}
              </>
            )}
        </div>
        {!isSubtask && !todo.completed && (
            <div className="ml-2 flex-shrink-0 flex items-center">
                {todo.dueDate && (
                    <button
                        onClick={handleAddToGoogleCalendar}
                        className="w-9 h-9 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors"
                        aria-label="Add to Google Calendar"
                    >
                        <GoogleCalendarIcon className="w-5 h-5" />
                    </button>
                )}
                 <div className="relative">
                    <button
                        onClick={() => setIsEditingDueDate(!isEditingDueDate)}
                        className="w-9 h-9 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors"
                        aria-label="Add or change due date"
                    >
                        <CalendarIcon className="w-5 h-5" />
                    </button>
                    <AnimatePresence>
                        {isEditingDueDate && (
                            <motion.div
                                ref={datePickerRef}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full right-0 mt-2 z-10"
                            >
                                <div className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 p-2 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700">
                                    <DayPicker
                                        mode="single"
                                        selected={todo.dueDate ? new Date(todo.dueDate) : undefined}
                                        onSelect={(date) => {
                                            onUpdateDueDate(todo.id, date ? date.getTime() : null);
                                            setIsEditingDueDate(false);
                                        }}
                                        className="!m-0"
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <button
                    onClick={() => setIsAddingSubtask(!isAddingSubtask)}
                    className="w-9 h-9 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors"
                    aria-label="Add subtask"
                >
                    <PlusCircleIcon className="w-6 h-6" />
                </button>
            </div>
        )}
      </motion.div>
      <AnimatePresence>
        {isAddingSubtask && (
          <motion.div 
            initial={{ height: 0, opacity: 0, marginTop: 0 }} 
            animate={{ height: 'auto', opacity: 1, marginTop: '0.5rem' }} 
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
              <form onSubmit={handleSubtaskSubmit} className="flex gap-2">
                  <input
                      ref={subtaskInputRef}
                      type="text"
                      value={subtaskText}
                      onChange={e => setSubtaskText(e.target.value)}
                      placeholder="Add a subtask..."
                      className="flex-1 w-full px-3 py-1.5 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition dark:placeholder-slate-400"
                  />
                  <button
                      type="submit"
                      className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                      disabled={!subtaskText.trim()}
                  >
                      Add
                  </button>
              </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TodoItem;