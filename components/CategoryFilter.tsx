import React from 'react';
import { CATEGORIES } from '../constants';

interface CategoryFilterProps {
  activeCategory: string;
  setActiveCategory: (id: string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ activeCategory, setActiveCategory }) => {
  const allCategories = [{ id: 'all', name: 'All' }, ...CATEGORIES];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 sm:-mx-6 px-4 sm:px-6">
      {allCategories.map(category => (
        <button
          key={category.id}
          onClick={() => setActiveCategory(category.id)}
          className={`
            flex-shrink-0 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200
            ${activeCategory === category.id
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }
          `}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;