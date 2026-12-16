import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Todo, TaskPriority, SortByType, TaskPreferences } from './types';
import { CATEGORIES } from './constants';
import { AnimatePresence, motion } from 'framer-motion';
import { isToday, isFuture, startOfDay, isSameDay } from 'date-fns';

// Components
import Header from './components/Header';
import Home from './components/Home';
import TodoList from './components/TodoList';
import CategoryFilter from './components/CategoryFilter';
import SortControl from './components/SortControl';
import CompletionFilter from './components/CompletionFilter';
import { AddTodoForm } from './components/AddTodoForm';
import BottomNavBar from './components/BottomNavBar';
import Auth from './components/Auth';
import ProfileModal from './components/ProfileModal';
import CalendarView from './components/CalendarView';
import ShopView from './components/ShopView';
import AdminDashboard from './components/AdminDashboard';
import AddTaskModal from './components/AddTaskModal';
import TaskPreferencesModal from './components/TaskPreferencesModal';

export type View = 'home' | 'list' | 'calendar' | 'shop' | 'admin';
type FilterByCompletion = 'all' | 'active' | 'completed';

const DEFAULT_PREFERENCES: TaskPreferences = {
  defaultCategory: CATEGORIES[0].id,
  defaultPriority: 'medium',
  defaultSortBy: 'createdAt',
  hideCompleted: false,
  soundEnabled: true,
  confettiEnabled: true,
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const App: React.FC = () => {
  // User & Auth State
  const [currentUser, setCurrentUser] = useState<string | null>(() => localStorage.getItem('liston_currentUser'));
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);

  // Core App State
  const [todos, setTodos] = useState<Todo[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [view, setView] = useState<View>('home');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortByType>('createdAt');
  const [completionFilter, setCompletionFilter] = useState<FilterByCompletion>('all');
  const [isAddTaskModalOpen, setAddTaskModalOpen] = useState(false);
  const [isPreferencesModalOpen, setPreferencesModalOpen] = useState(false);
  const [dateForNewTask, setDateForNewTask] = useState<Date>(new Date());
  const [preferences, setPreferences] = useState<TaskPreferences>(DEFAULT_PREFERENCES);

  const isAdmin = currentUser === 'admin@liston.com';

  // Load and save data from/to localStorage
  useEffect(() => {
    if (currentUser) {
      try {
        const savedTodos = localStorage.getItem(`todos_${currentUser}`);
        if (savedTodos) {
          setTodos(JSON.parse(savedTodos));
        } else {
          setTodos([]);
        }
        const savedPic = localStorage.getItem(`profilePic_${currentUser}`);
        if (savedPic) {
          setProfilePic(savedPic);
        } else {
          setProfilePic(null);
        }
        const savedPrefs = localStorage.getItem(`preferences_${currentUser}`);
        if (savedPrefs) {
          const parsed: TaskPreferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(savedPrefs) };
          setPreferences(parsed);
          setSortBy(parsed.defaultSortBy);
          setCompletionFilter(parsed.hideCompleted ? 'active' : 'all');
        } else {
          setPreferences(DEFAULT_PREFERENCES);
        }
      } catch (error) {
        console.error("Failed to load user data from localStorage", error);
        setTodos([]);
        setProfilePic(null);
        setPreferences(DEFAULT_PREFERENCES);
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`todos_${currentUser}`, JSON.stringify(todos));
    }
  }, [todos, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`preferences_${currentUser}`, JSON.stringify(preferences));
    }
  }, [preferences, currentUser]);

  // Theme management
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);
  
  // Handlers
  const handleLoginSuccess = (email: string) => {
    localStorage.setItem('liston_currentUser', email);
    setCurrentUser(email);
    setView('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('liston_currentUser');
    setCurrentUser(null);
  };
  
  const handleProfilePicChange = (dataUrl: string) => {
    if(currentUser) {
      localStorage.setItem(`profilePic_${currentUser}`, dataUrl);
      setProfilePic(dataUrl);
    }
  };

  const handlePreferencesChange = (updated: TaskPreferences) => {
    if (updated.defaultSortBy !== preferences.defaultSortBy) {
      setSortBy(updated.defaultSortBy);
    }
    if (updated.hideCompleted !== preferences.hideCompleted) {
      setCompletionFilter(updated.hideCompleted ? 'active' : 'all');
    }
    setPreferences(updated);
  };

  const handleResetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
    setSortBy(DEFAULT_PREFERENCES.defaultSortBy);
    setCompletionFilter(DEFAULT_PREFERENCES.hideCompleted ? 'active' : 'all');
  };

  const handleAddTodo = useCallback((text: string, category: string, dueDate: number | null, reminderAt: number | null, price?: number, quantity?: number, quantityUnit?: string, priority?: TaskPriority) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
      category,
      priority: priority ?? preferences.defaultPriority,
      dueDate,
      reminderAt,
      price,
      quantity,
      quantityUnit,
    };
    setTodos(prev => [...prev, newTodo]);
    setAddTaskModalOpen(false); // Close modal if open
  }, [preferences.defaultPriority]);

  const handleToggleTodo = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed, completedAt: !todo.completed ? Date.now() : null } : todo
    ));
  };

  const handleDeleteTodo = (id: string) => {
    const todoToDelete = todos.find(t => t.id === id);
    if (!todoToDelete) return;
    
    // Find all subtasks recursively
    const subtaskIdsToDelete: string[] = [];
    const findSubtasks = (parentId: string) => {
        todos.forEach(t => {
            if (t.parentId === parentId) {
                subtaskIdsToDelete.push(t.id);
                findSubtasks(t.id);
            }
        });
    };
    findSubtasks(id);

    setTodos(todos.filter(todo => todo.id !== id && !subtaskIdsToDelete.includes(todo.id)));
  };

  const handleAddSubtask = (text: string, parentId: string) => {
      const parentTodo = todos.find(t => t.id === parentId);
      if (!parentTodo) return;

      const newSubtask: Todo = {
          id: crypto.randomUUID(),
          text,
          completed: false,
          createdAt: Date.now(),
          completedAt: null,
          category: parentTodo.category,
          parentId,
          dueDate: parentTodo.dueDate,
      };
      // Insert subtask right after parent
      const parentIndex = todos.findIndex(t => t.id === parentId);
      const newTodos = [...todos];
      newTodos.splice(parentIndex + 1, 0, newSubtask);
      setTodos(newTodos);
  };

  const handleUpdateDueDate = (id: string, dueDate: number | null) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, dueDate } : todo
    ));
  };

  const handleUpdatePriority = (id: string, priority: TaskPriority) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, priority } : todo
    ));
  };
  
  const handleOpenAddTaskModal = (date: Date) => {
      setDateForNewTask(date);
      setAddTaskModalOpen(true);
  };
  
  const handleAddTaskFromModal = (text: string, category: string, price?: number, quantity?: number, quantityUnit?: string, priority?: TaskPriority) => {
    handleAddTodo(text, category, startOfDay(dateForNewTask).getTime(), null, price, quantity, quantityUnit, priority);
  };

  // Memoized calculations for performance
  const filteredAndSortedTodos = useMemo(() => {
    const parentTodos = todos.filter(todo => !todo.parentId);
    const subtasks = todos.filter(todo => todo.parentId);

    let filtered = parentTodos;

    if (activeCategory !== 'all') {
      filtered = filtered.filter(todo => todo.category === activeCategory);
    }

    if (completionFilter === 'active') {
      filtered = filtered.filter(todo => !todo.completed);
    } else if (completionFilter === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const weightA = PRIORITY_WEIGHT[a.priority || 'medium'];
        const weightB = PRIORITY_WEIGHT[b.priority || 'medium'];
        if (weightA !== weightB) return weightB - weightA;
      }
      if (sortBy === 'completedAt') {
        if (a.completed && b.completed) return (b.completedAt || 0) - (a.completedAt || 0);
        if (a.completed) return -1;
        if (b.completed) return 1;
      }
      return b.createdAt - a.createdAt; // Default sort
    });

    // Add subtasks back under their parents
    const result: Todo[] = [];
    filtered.forEach(parent => {
        result.push(parent);
        const findAndAddSubtasks = (pId: string) => {
            subtasks.forEach(sub => {
                if (sub.parentId === pId) {
                    result.push(sub);
                    findAndAddSubtasks(sub.id);
                }
            });
        };
        findAndAddSubtasks(parent.id);
    });

    return result;
  }, [todos, activeCategory, completionFilter, sortBy]);

  const stats = useMemo(() => {
      const activeTodos = todos.filter(t => !t.completed);
      const today = startOfDay(new Date());
      return {
          activeTotal: activeTodos.length,
          dueToday: activeTodos.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), today)).length,
          upcoming: activeTodos.filter(t => t.dueDate && isFuture(startOfDay(new Date(t.dueDate)))).length,
      }
  }, [todos]);

  const categoryCounts = useMemo(() => {
      return todos.reduce((acc, todo) => {
          if (!todo.completed) {
              acc[todo.category] = (acc[todo.category] || 0) + 1;
          }
          return acc;
      }, {} as { [key: string]: number });
  }, [todos]);
  
  const handleNavigate = (targetView: View, categoryId?: string) => {
      if (categoryId) {
          setActiveCategory(categoryId);
      }
      setView(targetView);
  };

  // Render logic
  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} theme={theme} setTheme={setTheme} />;
  }

  const renderView = () => {
    switch (view) {
      case 'home':
        return <Home stats={stats} categoryCounts={categoryCounts} onNavigate={handleNavigate} />;
      case 'list':
        return (
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 mt-6">
                <CompletionFilter activeFilter={completionFilter} setActiveFilter={setCompletionFilter} />
                <SortControl sortBy={sortBy} setSortBy={setSortBy} />
            </div>
            <CategoryFilter activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
            <TodoList
              todos={filteredAndSortedTodos}
              onToggle={handleToggleTodo}
              onDelete={handleDeleteTodo}
              onAddSubtask={handleAddSubtask}
              onUpdateDueDate={handleUpdateDueDate}
              onUpdatePriority={handleUpdatePriority}
              soundEnabled={preferences.soundEnabled}
              confettiEnabled={preferences.confettiEnabled}
              activeCategory={activeCategory}
            />
          </div>
        );
      case 'calendar':
        return <CalendarView 
            todos={todos}
            userEmail={currentUser}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
            onAddSubtask={handleAddSubtask}
            onUpdateDueDate={handleUpdateDueDate}
            onUpdatePriority={handleUpdatePriority}
            soundEnabled={preferences.soundEnabled}
            confettiEnabled={preferences.confettiEnabled}
            onAddTask={handleOpenAddTaskModal}
        />;
      case 'shop':
        return <ShopView
            todos={todos}
            onAddTodo={handleAddTodo}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
            onAddSubtask={handleAddSubtask}
            onUpdateDueDate={handleUpdateDueDate}
            onUpdatePriority={handleUpdatePriority}
            soundEnabled={preferences.soundEnabled}
            confettiEnabled={preferences.confettiEnabled}
        />;
      case 'admin':
          return isAdmin ? <AdminDashboard /> : <p>Access Denied</p>;
      default:
        return <Home stats={stats} categoryCounts={categoryCounts} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        theme={theme}
        setTheme={setTheme}
        profilePic={profilePic}
        onProfileClick={() => setProfileModalOpen(true)}
        onPreferencesClick={() => setPreferencesModalOpen(true)}
        onPdfDownload={() => alert('PDF Download clicked!')}
        onCloudSave={() => alert('Cloud Save clicked!')}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 flex flex-col w-full max-w-2xl mx-auto px-4 sm:px-6 pb-8">
        <AnimatePresence mode="wait">
            <motion.div
                key={view}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col min-w-0"
            >
                {renderView()}
            </motion.div>
        </AnimatePresence>
      </main>

      {view === 'list' && (
        <AddTodoForm
          onAdd={handleAddTodo}
          defaultCategory={preferences.defaultCategory}
          defaultPriority={preferences.defaultPriority}
        />
      )}

      <BottomNavBar view={view} setView={setView} isAdmin={isAdmin} />
      
      <AnimatePresence>
        {isProfileModalOpen && (
            <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setProfileModalOpen(false)}
                userEmail={currentUser}
                profilePic={profilePic}
                onProfilePicChange={handleProfilePicChange}
            />
        )}
        {isPreferencesModalOpen && (
            <TaskPreferencesModal
                isOpen={isPreferencesModalOpen}
                onClose={() => setPreferencesModalOpen(false)}
                preferences={preferences}
                onChangePreferences={handlePreferencesChange}
                onResetDefaults={handleResetPreferences}
            />
        )}
        {isAddTaskModalOpen && (
            <AddTaskModal 
                isOpen={isAddTaskModalOpen}
                onClose={() => setAddTaskModalOpen(false)}
                onAdd={handleAddTaskFromModal}
                selectedDate={dateForNewTask}
                defaultCategory={preferences.defaultCategory}
                defaultPriority={preferences.defaultPriority}
            />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
