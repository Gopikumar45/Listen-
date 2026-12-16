import React from 'react';

type FilterByCompletion = 'all' | 'active' | 'completed';

interface CompletionFilterProps {
  activeFilter: FilterByCompletion;
  setActiveFilter: (filter: FilterByCompletion) => void;
}

const CompletionFilter: React.FC<CompletionFilterProps> = ({ activeFilter, setActiveFilter }) => {
  const filters: { id: FilterByCompletion; name: string }[] = [
    { id: 'all', name: 'All' },
    { id: 'active', name: 'Active' },
    { id: 'completed', name: 'Completed' },
  ];

  return (
    <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-full">
      {filters.map(filter => (
        <button
          key={filter.id}
          onClick={() => setActiveFilter(filter.id)}
          className={`
            px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-200 focus:outline-none
            ${activeFilter === filter.id
              ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }
          `}
        >
          {filter.name}
        </button>
      ))}
    </div>
  );
};

export default CompletionFilter;
