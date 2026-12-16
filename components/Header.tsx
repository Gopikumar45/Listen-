import React from 'react';
import ThemeToggle from './ThemeToggle';
import { LogoIcon } from './icons/LogoIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloudUploadIcon } from './icons/CloudUploadIcon';
import { LogoutIcon } from './icons/LogoutIcon';
import { UserIcon } from './icons/UserIcon';
import { SlidersIcon } from './icons/SlidersIcon';

interface HeaderProps {
    theme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
    profilePic: string | null;
    onProfileClick: () => void;
    onPreferencesClick: () => void;
    onPdfDownload: () => void;
    onCloudSave: () => void;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme, profilePic, onProfileClick, onPreferencesClick, onPdfDownload, onCloudSave, onLogout }) => {
  return (
    <header className="bg-white dark:bg-slate-900 sticky top-0 z-20">
      <div className="px-4 py-3 sm:px-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <LogoIcon className="w-8 h-8 text-indigo-600"/>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                Liston
            </h1>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
            <button
                onClick={onPdfDownload}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                aria-label="Download list as PDF"
            >
                <DownloadIcon className="w-5 h-5" />
            </button>
            <button
                onClick={onCloudSave}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                aria-label="Save to Cloud"
            >
                <CloudUploadIcon className="w-5 h-5" />
            </button>
            
            <button
                onClick={onPreferencesClick}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                aria-label="Task Preferences"
                title="Task Preferences"
            >
                <SlidersIcon className="w-5 h-5" />
            </button>

            <ThemeToggle theme={theme} setTheme={setTheme} />

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

            <button
              onClick={onProfileClick}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
              aria-label="Open Profile"
            >
              {profilePic ? (
                <img src={profilePic} alt="Profile" className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <UserIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
              )}
            </button>

            <button
                onClick={onLogout}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 dark:focus:ring-offset-slate-900"
                aria-label="Logout"
            >
                <LogoutIcon className="w-5 h-5" />
            </button>
        </div>
      </div>
       <div className="h-px bg-slate-200 dark:bg-slate-700"></div>
    </header>
  );
};

export default Header;