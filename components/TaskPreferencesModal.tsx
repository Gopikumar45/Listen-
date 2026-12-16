import React from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../constants';
import { SortByType, TaskPreferences, TaskPriority } from '../types';
import { SlidersIcon } from './icons/SlidersIcon';

interface TaskPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: TaskPreferences;
  onChangePreferences: (updated: TaskPreferences) => void;
  onResetDefaults: () => void;
}

const PRIORITIES: { id: TaskPriority; label: string; activeClass: string }[] = [
  { id: 'low', label: 'Low', activeClass: 'bg-slate-600 text-white dark:bg-slate-500' },
  { id: 'medium', label: 'Medium', activeClass: 'bg-amber-500 text-white' },
  { id: 'high', label: 'High', activeClass: 'bg-rose-500 text-white' },
];

const ToggleRow: React.FC<{
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, description, checked, onToggle }) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${
        checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

const TaskPreferencesModal: React.FC<TaskPreferencesModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onChangePreferences,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  const update = <K extends keyof TaskPreferences>(key: K, value: TaskPreferences[K]) => {
    onChangePreferences({ ...preferences, [key]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-full bg-indigo-50 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <SlidersIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Task Preferences</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Customize defaults and completion behavior</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="pref-default-category" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Default Category
            </label>
            <select
              id="pref-default-category"
              value={preferences.defaultCategory}
              onChange={(e) => update('defaultCategory', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Default Task Priority
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => update('defaultPriority', p.id)}
                  className={`py-2 px-3 text-sm font-semibold rounded-lg transition-colors ${
                    preferences.defaultPriority === p.id
                      ? p.activeClass
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="pref-default-sort" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Default Sort Order
            </label>
            <select
              id="pref-default-sort"
              value={preferences.defaultSortBy}
              onChange={(e) => update('defaultSortBy', e.target.value as SortByType)}
              className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="createdAt">Newest First (Date)</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="completedAt">Completed First</option>
            </select>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-3 divide-y divide-slate-100 dark:divide-slate-700/70">
            <ToggleRow
              label="Completion Sound"
              description="Play subtle chime when checking off a task"
              checked={preferences.soundEnabled}
              onToggle={() => update('soundEnabled', !preferences.soundEnabled)}
            />
            <ToggleRow
              label="Confetti Animation"
              description="Show confetti burst on task completion"
              checked={preferences.confettiEnabled}
              onToggle={() => update('confettiEnabled', !preferences.confettiEnabled)}
            />
            <ToggleRow
              label="Hide Completed Tasks"
              description="Default Tasks view to active items only"
              checked={preferences.hideCompleted}
              onToggle={() => update('hideCompleted', !preferences.hideCompleted)}
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetDefaults}
            className="px-3 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800"
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TaskPreferencesModal;
