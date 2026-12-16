import React from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../constants';
import { View } from '../App';
import { ArrowRightIcon } from './icons/ArrowRightIcon';

interface HomeProps {
  stats: {
    activeTotal: number;
    dueToday: number;
    upcoming: number;
  };
  categoryCounts: { [key: string]: number };
  onNavigate: (view: View, categoryId?: string) => void;
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
};

const StatCard: React.FC<{ value: number; label: string; }> = ({ value, label }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-sm p-4 rounded-xl text-center">
    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{value}</p>
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</p>
  </div>
);

const Home: React.FC<HomeProps> = ({ stats, categoryCounts, onNavigate }) => {
  const greeting = getGreeting();
  const categoriesWithTasks = CATEGORIES.filter(c => categoryCounts[c.id] > 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="pt-6 space-y-8"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{greeting}!</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Here's your productivity at a glance.</p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        className="grid grid-cols-3 gap-4"
      >
        <motion.div variants={itemVariants}><StatCard value={stats.dueToday} label="Due Today" /></motion.div>
        <motion.div variants={itemVariants}><StatCard value={stats.activeTotal} label="Active Tasks" /></motion.div>
        <motion.div variants={itemVariants}><StatCard value={stats.upcoming} label="Upcoming" /></motion.div>
      </motion.div>

      <div>
        <motion.h2 variants={itemVariants} className="text-lg font-semibold text-slate-800 dark:text-white mb-3">
          Categories
        </motion.h2>
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-2 sm:grid-cols-3 gap-4"
        >
          {categoriesWithTasks.map(category => {
            const Icon = category.icon;
            return (
              <motion.button
                key={category.id}
                variants={itemVariants}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('list', category.id)}
                className={`p-4 rounded-lg flex flex-col items-start text-left focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 transition-all ${category.color}`}
              >
                <Icon className={`w-7 h-7 mb-3 ${category.textColor}`} />
                <p className={`font-semibold ${category.textColor}`}>{category.name}</p>
                <p className={`text-sm ${category.textColor} opacity-80`}>
                  {categoryCounts[category.id]} Task{categoryCounts[category.id] !== 1 && 's'}
                </p>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
      
      <motion.div variants={itemVariants}>
         <button 
            onClick={() => onNavigate('list', 'all')}
            className="w-full flex items-center justify-center gap-2 p-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
        >
            View All Tasks <ArrowRightIcon className="w-4 h-4" />
        </button>
      </motion.div>

    </motion.div>
  );
};

export default Home;
