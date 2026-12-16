import React, { useState, useMemo, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import { Todo, TaskPriority, MemoryItem } from '../types';
import TodoItem from './TodoItem';
import { AnimatePresence, motion } from 'framer-motion';
import { EmptyStateIcon } from './icons/EmptyStateIcon';
import { format, isSunday, isSameDay, parseISO } from 'date-fns';
import { indianHolidays2024 } from '../constants';
import { PlusIcon } from './icons/PlusIcon';
import HolidayListModal from './HolidayListModal';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';
import { CameraIcon } from './icons/CameraIcon';
import { PlayCircleIcon } from './icons/PlayCircleIcon';
import AddMemoryModal from './AddMemoryModal';
import MemoryPreviewModal from './MemoryPreviewModal';
import {
  getMemoriesByUser,
  addMemories,
  deleteMemory,
  formatDateKey,
} from '../utils/memoriesDb';

interface CalendarViewProps {
  todos: Todo[];
  userEmail: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddSubtask: (text: string, parentId: string) => void;
  onUpdateDueDate: (id: string, dueDate: number | null) => void;
  onUpdatePriority?: (id: string, priority: TaskPriority) => void;
  soundEnabled?: boolean;
  confettiEnabled?: boolean;
  onAddTask: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  todos,
  userEmail,
  onToggle,
  onDelete,
  onAddSubtask,
  onUpdateDueDate,
  onUpdatePriority,
  soundEnabled = true,
  confettiEnabled = true,
  onAddTask,
}) => {
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState<'calendar' | 'memories'>('calendar');
  const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
  const [isAddMemoryModalOpen, setIsAddMemoryModalOpen] = useState(false);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [previewMemory, setPreviewMemory] = useState<MemoryItem | null>(null);

  useEffect(() => {
    let active = true;
    getMemoriesByUser(userEmail)
      .then((items) => {
        if (active) setMemories(items);
      })
      .catch((err) => console.error('Failed to load memories:', err));
    return () => {
      active = false;
    };
  }, [userEmail]);

  const memoryUrls = useMemo(() => {
    const map = new Map<string, string>();
    memories.forEach((m) => {
      map.set(m.id, URL.createObjectURL(m.blob));
    });
    return map;
  }, [memories]);

  useEffect(() => {
    return () => {
      memoryUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [memoryUrls]);

  const handleSaveMemories = async (newItems: MemoryItem[]) => {
    await addMemories(newItems);
    setMemories((prev) => [...newItems, ...prev].sort((a, b) => b.createdAt - a.createdAt));
  };

  const handleDeleteMemory = async (id: string) => {
    await deleteMemory(id);
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const daysWithTodos = useMemo(() => {
    return todos
      .filter((todo) => todo.dueDate)
      .map((todo) => new Date(todo.dueDate!));
  }, [todos]);

  const daysWithMemories = useMemo(() => {
    const uniqueDates = new Set<string>(memories.map((m) => m.dateKey));
    return Array.from(uniqueDates).map((dateKey) => parseISO(dateKey));
  }, [memories]);

  const selectedDateKey = selectedDay ? formatDateKey(selectedDay) : '';

  const memoriesForSelectedDay = useMemo(() => {
    if (!selectedDateKey) return [];
    return memories.filter((m) => m.dateKey === selectedDateKey);
  }, [memories, selectedDateKey]);

  const todosForSelectedDay = useMemo(() => {
    if (!selectedDay) return [];
    return todos.filter((todo) =>
      todo.dueDate && isSameDay(new Date(todo.dueDate), selectedDay)
    );
  }, [todos, selectedDay]);

  const holidayForSelectedDay = useMemo(() => {
    if (!selectedDay) return null;
    return indianHolidays2024.find((h) => isSameDay(h.date, selectedDay));
  }, [selectedDay]);

  const groupedMemories = useMemo(() => {
    const groups = new Map<string, MemoryItem[]>();
    memories.forEach((m) => {
      const existing = groups.get(m.dateKey) || [];
      existing.push(m);
      groups.set(m.dateKey, existing);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [memories]);

  const modifiers = {
    'day-with-todos': daysWithTodos,
    'day-with-memories': daysWithMemories,
    'day-holiday': (date: Date) => indianHolidays2024.some((h) => isSameDay(h.date, date)),
    'day-sunday': isSunday,
  };

  const renderMemoryCard = (memory: MemoryItem) => {
    const url = memoryUrls.get(memory.id);
    if (!url) return null;

    return (
      <motion.button
        key={memory.id}
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => setPreviewMemory(memory)}
        className="group relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-pink-500"
      >
        <div className="relative aspect-square bg-slate-100 dark:bg-slate-900 overflow-hidden">
          {memory.mediaType === 'image' ? (
            <img
              src={url}
              alt={memory.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <>
              <video
                src={url}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                <PlayCircleIcon className="w-10 h-10 text-white drop-shadow" />
              </div>
            </>
          )}
          <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-black/60 text-white">
            {memory.mediaType}
          </span>
        </div>
        <div className="p-2.5">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
            {memory.title}
          </p>
          {memory.note && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {memory.note}
            </p>
          )}
        </div>
      </motion.button>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="pt-4"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-full border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${
              activeTab === 'calendar'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Calendar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('memories')}
            className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors flex items-center gap-1.5 ${
              activeTab === 'memories'
                ? 'bg-pink-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Memories</span>
            {memories.length > 0 && (
              <span
                className={`text-xs px-1.5 py-0.2 rounded-full ${
                  activeTab === 'memories'
                    ? 'bg-white/20 text-white'
                    : 'bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-300'
                }`}
              >
                {memories.length}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsAddMemoryModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm bg-pink-600 text-white font-semibold rounded-full shadow-sm hover:bg-pink-700 transition-colors"
        >
          <CameraIcon className="w-4 h-4" />
          Add Memory
        </button>
      </div>

      {activeTab === 'calendar' ? (
        <>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-sm text-slate-800 dark:text-slate-100">
            <DayPicker
              mode="single"
              selected={selectedDay}
              onSelect={setSelectedDay}
              modifiers={modifiers}
              showOutsideDays
              fixedWeeks
            />
          </div>

          <div className="mt-4 px-2 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 inline-block"></span>
              <span>Task Due</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 dark:bg-pink-400 inline-block"></span>
              <span>Memory</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-orange-500 dark:text-orange-400">H</span>
              <span>Holiday</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-rose-500 dark:text-rose-400">S</span>
              <span>Sunday</span>
            </div>
          </div>

          <div className="mt-4 px-1">
            <button
              onClick={() => setIsHolidayModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
            >
              <CalendarDaysIcon className="w-5 h-5" />
              View Full Holiday List
            </button>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3 px-1">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                {selectedDay ? format(selectedDay, 'MMMM d, yyyy') : 'Select a day'}
              </h2>
              {selectedDay && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAddMemoryModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-pink-50 dark:bg-pink-500/20 text-pink-600 dark:text-pink-300 font-semibold rounded-lg hover:bg-pink-100 dark:hover:bg-pink-500/30 transition-colors"
                  >
                    <CameraIcon className="w-4 h-4" />
                    Memory
                  </button>
                  <button
                    onClick={() => onAddTask(selectedDay)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Task
                  </button>
                </div>
              )}
            </div>

            {holidayForSelectedDay && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-3 py-2 mb-4 bg-orange-50 dark:bg-orange-500/10 rounded-lg text-orange-700 dark:text-orange-300 font-semibold text-sm flex items-center gap-2"
              >
                🎉 {holidayForSelectedDay.name}
              </motion.div>
            )}

            {memoriesForSelectedDay.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-2 px-1">
                  Memories ({memoriesForSelectedDay.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {memoriesForSelectedDay.map(renderMemoryCard)}
                </div>
              </div>
            )}

            {todosForSelectedDay.length > 0 ? (
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {todosForSelectedDay.map((todo) => (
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
            ) : (
              !holidayForSelectedDay && memoriesForSelectedDay.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 py-8"
                >
                  <EmptyStateIcon className="w-16 h-16 mb-4 text-slate-400 dark:text-slate-500" />
                  <h3 className="text-lg font-semibold">No tasks or memories for this day.</h3>
                  <p className="mt-1 text-sm">Add a task or save a photo/video memory above!</p>
                </motion.div>
              )
            )}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {groupedMemories.length > 0 ? (
            groupedMemories.map(([dateKey, items]) => (
              <div key={dateKey}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(parseISO(dateKey));
                    setActiveTab('calendar');
                  }}
                  className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 mb-2.5 flex items-center gap-2"
                >
                  <span>{format(parseISO(dateKey), 'MMMM d, yyyy')}</span>
                  <span className="text-xs font-medium text-slate-400">({items.length})</span>
                </button>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {items.map(renderMemoryCard)}
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 py-16">
              <CameraIcon className="w-16 h-16 mb-4 text-slate-400 dark:text-slate-500" />
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">No memories yet</h3>
              <p className="mt-1 text-sm max-w-xs">
                Capture photos and videos on any calendar date to build your personal memory timeline.
              </p>
              <button
                type="button"
                onClick={() => setIsAddMemoryModalOpen(true)}
                className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-lg transition-colors"
              >
                Add Your First Memory
              </button>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {isHolidayModalOpen && (
          <HolidayListModal
            isOpen={isHolidayModalOpen}
            onClose={() => setIsHolidayModalOpen(false)}
          />
        )}
        {isAddMemoryModalOpen && (
          <AddMemoryModal
            isOpen={isAddMemoryModalOpen}
            onClose={() => setIsAddMemoryModalOpen(false)}
            selectedDate={selectedDay || new Date()}
            userEmail={userEmail}
            onSave={handleSaveMemories}
          />
        )}
        {previewMemory && (
          <MemoryPreviewModal
            memory={previewMemory}
            mediaUrl={memoryUrls.get(previewMemory.id) || null}
            onClose={() => setPreviewMemory(null)}
            onDelete={handleDeleteMemory}
            onJumpToDate={(dateKey) => {
              setSelectedDay(parseISO(dateKey));
              setActiveTab('calendar');
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CalendarView;