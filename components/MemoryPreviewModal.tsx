import React from 'react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { MemoryItem } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface MemoryPreviewModalProps {
  memory: MemoryItem | null;
  mediaUrl: string | null;
  onClose: () => void;
  onDelete: (id: string) => Promise<void>;
  onJumpToDate?: (dateKey: string) => void;
}

const MemoryPreviewModal: React.FC<MemoryPreviewModalProps> = ({
  memory,
  mediaUrl,
  onClose,
  onDelete,
  onJumpToDate,
}) => {
  if (!memory || !mediaUrl) return null;

  const formattedDate = (() => {
    try {
      return format(parseISO(memory.dateKey), 'MMMM d, yyyy');
    } catch {
      return memory.dateKey;
    }
  })();

  const handleDelete = async () => {
    await onDelete(memory.id);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-black flex items-center justify-center max-h-[60vh] overflow-hidden">
          {memory.mediaType === 'image' ? (
            <img
              src={mediaUrl}
              alt={memory.title}
              className="w-full max-h-[60vh] object-contain"
            />
          ) : (
            <video
              src={mediaUrl}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[60vh] object-contain"
            />
          )}
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-300">
                  {memory.mediaType}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToDate?.(memory.dateKey);
                    onClose();
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {formattedDate}
                </button>
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-1 break-words">
                {memory.title}
              </h3>
              {memory.note && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 whitespace-pre-wrap break-words">
                  {memory.note}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleDelete}
              className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/30 transition-colors"
              aria-label="Delete memory"
              title="Delete memory"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MemoryPreviewModal;
