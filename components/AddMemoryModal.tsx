import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { MemoryItem, MemoryMediaType } from '../types';
import { formatDateKey } from '../utils/memoriesDb';
import { CameraIcon } from './icons/CameraIcon';
import { PlayCircleIcon } from './icons/PlayCircleIcon';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  userEmail: string;
  onSave: (memories: MemoryItem[]) => Promise<void>;
}

interface SelectedMediaFile {
  file: File;
  mediaType: MemoryMediaType;
  previewUrl: string;
}

const AddMemoryModal: React.FC<AddMemoryModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  userEmail,
  onSave,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<SelectedMediaFile[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      selectedFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [selectedFiles]);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    const validFiles: SelectedMediaFile[] = [];
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        validFiles.push({
          file,
          mediaType: 'image',
          previewUrl: URL.createObjectURL(file),
        });
      } else if (file.type.startsWith('video/')) {
        validFiles.push({
          file,
          mediaType: 'video',
          previewUrl: URL.createObjectURL(file),
        });
      }
    }

    if (validFiles.length === 0) {
      setError('Please select valid image or video files.');
      return;
    }

    selectedFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setSelectedFiles(validFiles);
    if (!title && validFiles.length === 1) {
      const baseName = validFiles[0].file.name.replace(/\.[^/.]+$/, '');
      setTitle(baseName);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setError('Please choose at least one photo or video.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      const dateKey = formatDateKey(selectedDate);
      const now = Date.now();
      const newMemories: MemoryItem[] = selectedFiles.map((item, idx) => ({
        id: crypto.randomUUID(),
        userEmail,
        dateKey,
        mediaType: item.mediaType,
        title: title.trim() || item.file.name.replace(/\.[^/.]+$/, '') || 'Memory',
        note: note.trim() || undefined,
        mimeType: item.file.type || (item.mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
        blob: item.file,
        createdAt: now + idx,
      }));

      await onSave(newMemories);
      setSelectedFiles([]);
      setTitle('');
      setNote('');
      onClose();
    } catch (err) {
      console.error('Failed to save memory:', err);
      setError('Could not save memory. Please try a smaller file or try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    selectedFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setSelectedFiles([]);
    setTitle('');
    setNote('');
    setError('');
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-500/20 flex items-center justify-center text-pink-600 dark:text-pink-400">
            <CameraIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Add Memory</h2>
            <p className="text-xs font-semibold text-pink-600 dark:text-pink-400">
              {format(selectedDate, 'MMMM d, yyyy')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          {selectedFiles.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-pink-400 dark:hover:border-pink-400 hover:bg-pink-50/40 dark:hover:bg-pink-500/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-2 text-pink-500 dark:text-pink-400">
                <CameraIcon className="w-7 h-7" />
                <PlayCircleIcon className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Tap to choose Photos or Videos
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Supports JPG, PNG, WebP, MP4, WebM &amp; multiple files
              </p>
            </button>
          ) : (
            <div className="space-y-2">
              <div className={`grid gap-2 ${selectedFiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {selectedFiles.map((item, index) => (
                  <div
                    key={index}
                    className="relative rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 aspect-video flex items-center justify-center"
                  >
                    {item.mediaType === 'image' ? (
                      <img
                        src={item.previewUrl}
                        alt="Memory preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={item.previewUrl}
                        controls
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-black/60 text-white">
                      {item.mediaType}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-pink-600 dark:text-pink-400 hover:underline"
              >
                Change selected file(s) ({selectedFiles.length} chosen)
              </button>
            </div>
          )}

          <div>
            <label htmlFor="memory-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Caption / Title
            </label>
            <input
              id="memory-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Evening walk, Birthday moment..."
              className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 dark:placeholder-slate-400"
            />
          </div>

          <div>
            <label htmlFor="memory-note" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Note (optional)
            </label>
            <textarea
              id="memory-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a quick memory note..."
              className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 dark:placeholder-slate-400 resize-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-500">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={selectedFiles.length === 0 || isSaving}
              className="px-5 py-2 text-sm font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Save Memory'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AddMemoryModal;
