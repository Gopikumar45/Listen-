import React from 'react';
import { BriefcaseIcon } from './components/icons/BriefcaseIcon';
import { UserIcon } from './components/icons/UserIcon';
import { ShoppingBagIcon } from './components/icons/ShoppingBagIcon';
import { HeartIcon } from './components/icons/HeartIcon';
import { BellAlertIcon } from './components/icons/BellAlertIcon';
import { PaperAirplaneIcon } from './components/icons/PaperAirplaneIcon';
import { AcademicCapIcon } from './components/icons/AcademicCapIcon';
import { UsersIcon } from './components/icons/UsersIcon';
import { PlayCircleIcon } from './components/icons/PlayCircleIcon';
import { CameraIcon } from './components/icons/CameraIcon';
import { ChatBubbleLeftRightIcon } from './components/icons/ChatBubbleLeftRightIcon';
import { ClipboardDocumentListIcon } from './components/icons/ClipboardDocumentListIcon';
import { Product } from './types';
import { MilkIcon } from './components/icons/MilkIcon';
import { BreadIcon } from './components/icons/BreadIcon';
import { AppleIcon } from './components/icons/AppleIcon';
import { DevicePhoneMobileIcon } from './components/icons/DevicePhoneMobileIcon';
import { TshirtIcon } from './components/icons/TshirtIcon';
import { HeadphonesIcon } from './components/icons/HeadphonesIcon';
import { LaptopIcon } from './components/icons/LaptopIcon';
import { JeansIcon } from './components/icons/JeansIcon';
import { SneakersIcon } from './components/icons/SneakersIcon';
import { ChickenIcon } from './components/icons/ChickenIcon';
import { EggsIcon } from './components/icons/EggsIcon';


interface Category {
  id: string;
  name: string;
  color: string;
  textColor: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

export const CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', color: 'bg-sky-100 dark:bg-sky-500/20', textColor: 'text-sky-600 dark:text-sky-300', icon: BriefcaseIcon },
  { id: 'job', name: 'Job', color: 'bg-gray-100 dark:bg-gray-500/20', textColor: 'text-gray-600 dark:text-gray-300', icon: BriefcaseIcon },
  { id: 'office-work', name: 'Office work', color: 'bg-purple-100 dark:bg-purple-500/20', textColor: 'text-purple-600 dark:text-purple-300', icon: BriefcaseIcon },
  { id: 'personal', name: 'Personal', color: 'bg-violet-100 dark:bg-violet-500/20', textColor: 'text-violet-600 dark:text-violet-300', icon: UserIcon },
  { id: 'shopping', name: 'Shopping', color: 'bg-rose-100 dark:bg-rose-500/20', textColor: 'text-rose-600 dark:text-rose-300', icon: ShoppingBagIcon },
  { id: 'milk', name: 'Milk', color: 'bg-blue-100 dark:bg-blue-500/20', textColor: 'text-blue-600 dark:text-blue-300', icon: MilkIcon },
  { id: 'jeans', name: 'Jeans', color: 'bg-gray-100 dark:bg-gray-500/20', textColor: 'text-gray-600 dark:text-gray-300', icon: JeansIcon },
  { id: 'apple', name: 'Apple', color: 'bg-red-100 dark:bg-red-500/20', textColor: 'text-red-600 dark:text-red-300', icon: AppleIcon },
  { id: 'eggs', name: 'Eggs', color: 'bg-lime-100 dark:bg-lime-500/20', textColor: 'text-lime-600 dark:text-lime-300', icon: EggsIcon },
  { id: 'health', name: 'Health', color: 'bg-emerald-100 dark:bg-emerald-500/20', textColor: 'text-emerald-600 dark:text-emerald-300', icon: HeartIcon },
  { id: 'alarm', name: 'Alarm', color: 'bg-yellow-100 dark:bg-yellow-500/20', textColor: 'text-yellow-600 dark:text-yellow-300', icon: BellAlertIcon },
  { id: 'travel', name: 'Travel', color: 'bg-teal-100 dark:bg-teal-500/20', textColor: 'text-teal-600 dark:text-teal-300', icon: PaperAirplaneIcon },
  { id: 'learning', name: 'Learning', color: 'bg-amber-100 dark:bg-amber-500/20', textColor: 'text-amber-600 dark:text-amber-300', icon: AcademicCapIcon },
  { id: 'study', name: 'Study', color: 'bg-cyan-100 dark:bg-cyan-500/20', textColor: 'text-cyan-600 dark:text-cyan-300', icon: AcademicCapIcon },
  { id: 'homework', name: 'Home work', color: 'bg-lime-100 dark:bg-lime-500/20', textColor: 'text-lime-600 dark:text-lime-300', icon: ClipboardDocumentListIcon },
  { id: 'college', name: 'College', color: 'bg-indigo-100 dark:bg-indigo-500/20', textColor: 'text-indigo-600 dark:text-indigo-300', icon: AcademicCapIcon },
  { id: 'exams', name: 'Exams', color: 'bg-orange-100 dark:bg-orange-500/20', textColor: 'text-orange-600 dark:text-orange-300', icon: AcademicCapIcon },
  { id: 'social', name: 'Social', color: 'bg-pink-100 dark:bg-pink-500/20', textColor: 'text-pink-600 dark:text-pink-300', icon: UsersIcon },
  { id: 'youtube', name: 'YouTube', color: 'bg-red-100 dark:bg-red-500/20', textColor: 'text-red-600 dark:text-red-300', icon: PlayCircleIcon },
  { id: 'instagram', name: 'Instagram', color: 'bg-fuchsia-100 dark:bg-fuchsia-500/20', textColor: 'text-fuchsia-600 dark:text-fuchsia-300', icon: CameraIcon },
  { id: 'facebook', name: 'Facebook', color: 'bg-blue-100 dark:bg-blue-500/20', textColor: 'text-blue-600 dark:text-blue-300', icon: ChatBubbleLeftRightIcon },
  { id: 'whatsapp', name: 'WhatsApp', color: 'bg-green-100 dark:bg-green-500/20', textColor: 'text-green-600 dark:text-green-300', icon: ChatBubbleLeftRightIcon },
];

export const PRODUCT_CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'groceries', name: 'Groceries' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'fashion', name: 'Fashion' },
];

export const PRODUCTS: Product[] = [
    { id: 'p1', name: 'Milk', price: 70, icon: MilkIcon, category: 'groceries' },
    { id: 'p2', name: 'Bread', price: 20, icon: BreadIcon, category: 'groceries' },
    { id: 'p3', name: 'Apples', price: 1.99, icon: AppleIcon, category: 'groceries' },
    { id: 'p4', name: 'Chicken', price: 280, icon: ChickenIcon, category: 'groceries' },
    { id: 'p5', name: 'Eggs', price: 20, icon: EggsIcon, category: 'groceries' },
    { id: 'p6', name: 'Rice', price: 20, icon: ShoppingBagIcon, category: 'groceries' },
    { id: 'p7', name: 'Headphones', price: 900, icon: HeadphonesIcon, category: 'electronics' },
    { id: 'p8', name: 'Smartphone', price: 16000, icon: DevicePhoneMobileIcon, category: 'electronics' },
    { id: 'p9', name: 'Laptop', price: 40000, icon: LaptopIcon, category: 'electronics' },
    { id: 'p10', name: 'T-Shirt', price: 120, icon: TshirtIcon, category: 'fashion' },
    { id: 'p11', name: 'Jeans', price: 850, icon: JeansIcon, category: 'fashion' },
    { id: 'p12', name: 'Sneakers', price: 550, icon: SneakersIcon, category: 'fashion' },
];

export const indianHolidays2024: { date: Date; name: string }[] = [
  { date: new Date(2024, 0, 26), name: "Republic Day" },
  { date: new Date(2024, 2, 25), name: "Holi" },
  { date: new Date(2024, 2, 29), name: "Good Friday" },
  { date: new Date(2024, 3, 11), name: "Eid-ul-Fitr" },
  { date: new Date(2024, 3, 17), name: "Ram Navami" },
  { date: new Date(2024, 4, 23), name: "Buddha Purnima" },
  { date: new Date(2024, 5, 17), name: "Eid-ul-Adha" },
  { date: new Date(2024, 7, 15), name: "Independence Day" },
  { date: new Date(2024, 7, 19), name: "Raksha Bandhan" },
  { date: new Date(2024, 7, 26), name: "Janmashtami" },
  { date: new Date(2024, 9, 2), name: "Gandhi Jayanti" },
  { date: new Date(2024, 9, 12), name: "Dussehra" },
  { date: new Date(2024, 9, 31), name: "Diwali" },
  { date: new Date(2024, 10, 15), name: "Guru Nanak Jayanti" },
  { date: new Date(2024, 11, 25), name: "Christmas" },
];