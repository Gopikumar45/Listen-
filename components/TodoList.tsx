import React from 'react';
import { Todo, TaskPriority } from '../types';
import TodoItem from './TodoItem';
import { EmptyStateIcon } from './icons/EmptyStateIcon';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORIES } from '../constants';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddSubtask: (text: string, parentId: string) => void;
  onUpdateDueDate: (id: string, dueDate: number | null) => void;
  onUpdatePriority?: (id: string, priority: TaskPriority) => void;
  soundEnabled?: boolean;
  confettiEnabled?: boolean;
  activeCategory: string;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  onToggle,
  onDelete,
  onAddSubtask,
  onUpdateDueDate,
  onUpdatePriority,
  soundEnabled = true,
  confettiEnabled = true,
  activeCategory,
}) => {
  if (todos.length === 0) {
    const categoryName = CATEGORIES.find(c => c.id === activeCategory)?.name || 'tasks';
    const emptyMessage = activeCategory === 'all' 
      ? "Welcome to Liston!" 
      : `No tasks in ${categoryName}.`;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 py-12 px-4"
      >
        <EmptyStateIcon className="w-24 h-24 mb-4 text-slate-400 dark:text-slate-500" />
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">{emptyMessage}</h2>
        <p className="mt-2 text-sm sm:text-base">Add a new task below to get started.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3 pt-4">
      <AnimatePresence initial={false}>
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={() => onDelete(todo.id)}
            onAddSubtask={onAddSubtask}
            onUpdateDueDate={onUpdateDueDate}
            onUpdatePriority={onUpdatePriority}
            soundEnabled={soundEnabled}
            confettiEnabled={confettiEnabled}
            isSubtask={!!todo.parentId}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default TodoList;