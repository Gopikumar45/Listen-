import React from 'react';

export type TaskPriority = 'low' | 'medium' | 'high';
export type SortByType = 'createdAt' | 'completedAt' | 'priority';

export interface TaskPreferences {
  defaultCategory: string;
  defaultPriority: TaskPriority;
  defaultSortBy: SortByType;
  hideCompleted: boolean;
  soundEnabled: boolean;
  confettiEnabled: boolean;
}

// Fix: Added Todo, Product, and User types to resolve missing export errors across multiple components.
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  completedAt: number | null;
  category: string;
  priority?: TaskPriority;
  parentId?: string;
  dueDate?: number | null;
  reminderAt?: number | null;
  reminderSent?: boolean;
  price?: number;
  quantity?: number;
  quantityUnit?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  dealPrice?: number;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  category: string;
}

export interface User {
  email: string;
  password?: string;
}

export interface CalendarEvent {
  id: string;
  date: number; // Store as timestamp for the start of the day
  text: string;
  completed: boolean;
}

export type MemoryMediaType = 'image' | 'video';

export interface MemoryItem {
  id: string;
  userEmail: string;
  dateKey: string; // YYYY-MM-DD
  mediaType: MemoryMediaType;
  title: string;
  note?: string;
  mimeType: string;
  blob: Blob;
  createdAt: number;
}