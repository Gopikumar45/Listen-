import React, { useMemo, useState } from 'react';
import { Todo, Product, TaskPriority } from '../types';
import TodoList from './TodoList';
import ShoppingTotal from './ShoppingTotal';
import { motion } from 'framer-motion';
import { PRODUCTS, PRODUCT_CATEGORIES } from '../constants';
import { PlusIcon } from './icons/PlusIcon';
import { AmazonIcon } from './icons/AmazonIcon';
import { FlipkartIcon } from './icons/FlipkartIcon';
import { MeeshoIcon } from './icons/MeeshoIcon';
import { MyntraIcon } from './icons/MyntraIcon';
import { SwiggyIcon } from './icons/SwiggyIcon';
import { JioMartIcon } from './icons/JioMartIcon';


interface ShopViewProps {
  todos: Todo[];
  onAddTodo: (text: string, category: string, dueDate: number | null, reminderAt: number | null, price?: number, quantity?: number) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddSubtask: (text: string, parentId: string) => void;
  onUpdateDueDate: (id: string, dueDate: number | null) => void;
  onUpdatePriority?: (id: string, priority: TaskPriority) => void;
  soundEnabled?: boolean;
  confettiEnabled?: boolean;
}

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

const ProductCard: React.FC<{ product: Product, onAddItem: (name: string, price: number) => void }> = ({ product, onAddItem }) => {
  const Icon = product.icon;
  const price = product.dealPrice || product.price;

  return (
    <motion.div
      variants={itemVariants}
      className="relative flex-shrink-0 w-32 bg-white dark:bg-slate-800 rounded-xl shadow-md border border-slate-100 dark:border-slate-700 p-3 flex flex-col"
    >
      {product.dealPrice && (
        <div className="absolute top-0 left-0 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-tl-xl rounded-br-lg z-10">DEAL</div>
      )}
      <Icon className="w-16 h-16 mx-auto text-slate-500 dark:text-slate-400" />
      <div className="flex-1 mt-2 text-center">
        <p className="font-semibold text-sm text-slate-700 dark:text-slate-300 leading-tight">{product.name}</p>
        <div className="mt-1">
          {product.dealPrice && <p className="text-xs text-slate-400 dark:text-slate-500 line-through">₹{product.price.toFixed(2)}</p>}
          <p className="font-bold text-slate-800 dark:text-slate-100">₹{price.toFixed(2)}</p>
        </div>
      </div>
      <motion.button
        onClick={() => onAddItem(product.name, price)}
        whileTap={{ scale: 0.95 }}
        className="mt-2 w-full flex items-center justify-center gap-1.5 text-sm bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors"
      >
        <PlusIcon className="w-4 h-4" /> Add
      </motion.button>
    </motion.div>
  );
};

const ExternalShopButton: React.FC<{
    href: string;
    name: string;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    className?: string;
    iconClassName?: string;
}> = ({ href, name, icon: Icon, className, iconClassName }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex flex-col items-center justify-center p-3 rounded-xl shadow-md border border-slate-100 dark:border-slate-700 transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 text-center ${className}`}
    >
        <Icon className={`w-10 h-10 mb-2 ${iconClassName}`} />
        <span className="text-xs font-semibold leading-tight">{name}</span>
    </a>
);


const ShopView: React.FC<ShopViewProps> = ({
  todos,
  onAddTodo,
  onToggle,
  onDelete,
  onAddSubtask,
  onUpdateDueDate,
  onUpdatePriority,
  soundEnabled = true,
  confettiEnabled = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const shoppingTodos = useMemo(() => {
    // This logic correctly displays the shopping list with its subtasks
    const todoMap = new Map(todos.map(t => [t.id, t]));
    const shoppingItems = todos.filter(t => t.category === 'shopping');
    const visibleIds = new Set(shoppingItems.map(t => t.id));

    shoppingItems.forEach(item => {
        let current = item;
        while (current && current.parentId) {
            visibleIds.add(current.parentId);
            current = todoMap.get(current.parentId);
        }
    });

    return todos
      .filter(t => visibleIds.has(t.id))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [todos]);

  const shoppingTotal = useMemo(() => {
    return shoppingTodos.reduce((total, todo) => {
      if (!todo.completed && typeof todo.price === 'number' && typeof todo.quantity === 'number') {
        return total + (todo.price * todo.quantity);
      }
      return total;
    }, 0);
  }, [shoppingTodos]);

  const handleAddItem = (name: string, price: number) => {
    onAddTodo(name, 'shopping', null, null, price, 1);
  };
  
  const deals = useMemo(() => PRODUCTS.filter(p => p.dealPrice), []);
  
  const browsableProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
        const categoryMatch = activeCategory === 'all' || p.category === activeCategory;
        const searchMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return categoryMatch && searchMatch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="pt-6 space-y-8"
    >
      <motion.div variants={itemVariants} className="px-1">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Shop</h1>
        <div className="mt-3 relative">
            <input 
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition dark:placeholder-slate-400"
            />
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </motion.div>
      
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 px-1">
            Shop on your favorite apps
        </h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 px-1">
            <ExternalShopButton
                href="https://www.amazon.in"
                name="Amazon"
                icon={AmazonIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
            <ExternalShopButton
                href="https://www.flipkart.com"
                name="Flipkart"
                icon={FlipkartIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
            <ExternalShopButton
                href="https://www.meesho.com"
                name="Meesho"
                icon={MeeshoIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
            <ExternalShopButton
                href="https://www.myntra.com"
                name="Myntra"
                icon={MyntraIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
            <ExternalShopButton
                href="https://www.jiomart.com"
                name="JioMart"
                icon={JioMartIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
            <ExternalShopButton
                href="https://www.swiggy.com/instamart"
                name="Instamart"
                icon={SwiggyIcon}
                className="bg-white dark:bg-slate-800 text-black dark:text-white"
            />
        </div>
    </motion.div>

      <motion.div variants={itemVariants}>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 px-1">Today's Deals</h2>
          <div className="flex gap-4 pb-2 -mx-4 sm:-mx-6 px-4 sm:px-6 overflow-x-auto">
            {deals.map(product => (
                <ProductCard key={product.id} product={product} onAddItem={handleAddItem} />
            ))}
          </div>
      </motion.div>

      <motion.div variants={itemVariants}>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 px-1">Browse Products</h2>
          <div className="flex items-center gap-2 overflow-x-auto pb-3 -mx-4 sm:-mx-6 px-4 sm:px-6">
            {PRODUCT_CATEGORIES.map(category => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex-shrink-0 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
                  activeCategory === category.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4 px-1">
              {browsableProducts.map(product => (
                 <ProductCard key={product.id} product={product} onAddItem={handleAddItem} />
              ))}
          </div>
      </motion.div>
        
      <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <motion.h2 variants={itemVariants} className="text-lg font-semibold text-slate-800 dark:text-white px-1">
            Your Shopping List
          </motion.h2>

          {shoppingTotal > 0 && (
               <motion.div variants={itemVariants} layout>
                  <ShoppingTotal total={shoppingTotal} />
              </motion.div>
          )}

          <motion.div variants={itemVariants}>
              <TodoList
                  todos={shoppingTodos}
                  onToggle={onToggle}
                  onDelete={onDelete}
                  onAddSubtask={onAddSubtask}
                  onUpdateDueDate={onUpdateDueDate}
                  onUpdatePriority={onUpdatePriority}
                  soundEnabled={soundEnabled}
                  confettiEnabled={confettiEnabled}
                  activeCategory="shopping"
              />
          </motion.div>
      </div>
    </motion.div>
  );
};

export default ShopView;