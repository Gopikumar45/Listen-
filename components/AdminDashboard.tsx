import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Todo, User } from '../types';

interface UserData {
  email: string;
  totalTasks: number;
  completedTasks: number;
  tasks: Todo[];
}

const AdminDashboard: React.FC = () => {
  const [usersData, setUsersData] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const usersJSON = localStorage.getItem('liston_users');
      const allUsers: User[] = usersJSON ? JSON.parse(usersJSON) : [];

      const data: UserData[] = allUsers.map(user => {
        const todosJSON = localStorage.getItem(`todos_${user.email}`);
        let tasks: Todo[] = [];
        if (todosJSON) {
            try {
                tasks = JSON.parse(todosJSON);
                if(!Array.isArray(tasks)) tasks = [];
            } catch {
                tasks = [];
            }
        }
        
        const completedTasks = tasks.filter(t => t.completed).length;
        
        return {
          email: user.email,
          totalTasks: tasks.length,
          completedTasks,
          tasks,
        };
      });

      setUsersData(data);
    } catch (error) {
      console.error("Failed to load admin dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  if (isLoading) {
    return <div className="p-6 text-center">Loading user data...</div>;
  }
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.07 },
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
      className="pt-6 space-y-6"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Overview of all registered users and their data.
        </p>
      </motion.div>

      <div className="space-y-4">
        {usersData.length > 0 ? (
          usersData.map((user) => (
            <motion.div
              key={user.email}
              variants={itemVariants}
              className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md border border-slate-100 dark:border-slate-700"
            >
              <h2 className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">{user.email}</h2>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 dark:text-slate-300">
                <span><span className="font-bold">{user.totalTasks}</span> Total Tasks</span>
                <span><span className="font-bold">{user.completedTasks}</span> Completed</span>
              </div>
              {user.tasks.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2">Recent Tasks</h3>
                  <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {user.tasks.slice(0, 3).map(task => (
                      <li key={task.id} className={`truncate ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        • {task.text}
                      </li>
                    ))}
                  </ul>
                  {user.tasks.length > 3 && (
                     <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">...and {user.tasks.length - 3} more.</p>
                  )}
                </div>
              )}
            </motion.div>
          ))
        ) : (
          <motion.p variants={itemVariants} className="text-center text-slate-500 py-8">
            No user data found in local storage.
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

export default AdminDashboard;