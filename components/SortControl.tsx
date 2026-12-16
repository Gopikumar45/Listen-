import React from 'react';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

import { SortByType } from '../types';

interface SortControlProps {
  sortBy: SortByType;
  setSortBy: (sortBy: SortByType) => void;
}

const SortControl: React.FC<SortControlProps> = ({ sortBy, setSortBy }) => {
  return (
    <div className="relative flex-shrink-0">
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value as SortByType)}
        className="appearance-none bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-sm rounded-full py-2 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 cursor-pointer"
        aria-label="Sort tasks by"
      >
        <option value="createdAt">Sort by Date</option>
        <option value="priority">Sort by Priority</option>
        <option value="completedAt">Sort by Done</option>
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <ChevronDownIcon className="w-4 h-4 text-slate-400" />
      </div>
    </div>
  );
};

export default SortControl;