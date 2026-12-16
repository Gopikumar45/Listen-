import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoIcon } from './icons/LogoIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { FacebookIcon } from './icons/FacebookIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeSlashIcon } from './icons/EyeSlashIcon';
import ThemeToggle from './ThemeToggle';

interface AuthProps {
  onLoginSuccess: (email: string) => void;
  theme?: 'light' | 'dark';
  setTheme?: (theme: 'light' | 'dark') => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess, theme, setTheme }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleAuthAction = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLoginView) {
      // Login logic
      try {
        const users = JSON.parse(localStorage.getItem('liston_users') || '[]');
        const user = users.find((u: any) => u.email === email && u.password === password);
        if (user) {
          onLoginSuccess(email);
        } else {
          setError('Invalid email or password.');
        }
      } catch (err) {
        setError('An error occurred. Please try again.');
      }
    } else {
      // Signup logic
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      try {
        const users = JSON.parse(localStorage.getItem('liston_users') || '[]');
        const existingUser = users.find((u: any) => u.email === email);
        if (existingUser) {
          setError('An account with this email already exists.');
        } else {
          const newUser = { email, password };
          users.push(newUser);
          localStorage.setItem('liston_users', JSON.stringify(users));
          onLoginSuccess(email);
        }
      } catch (err) {
        setError('An error occurred. Please try again.');
      }
    }
  };
  
  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    const email = `mock.${provider}.user@example.com`;
    const password = 'sociallogin'; // mock password
    try {
      let users = JSON.parse(localStorage.getItem('liston_users') || '[]');
      const existingUser = users.find((u: any) => u.email === email);
      if (!existingUser) {
        const newUser = { email, password };
        users.push(newUser);
        localStorage.setItem('liston_users', JSON.stringify(users));
      }
      onLoginSuccess(email);
    } catch (err) {
      setError('An error occurred with social login. Please try again.');
    }
  };

  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-4 bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
        {theme && setTheme && (
          <div className="absolute top-4 right-4">
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        )}
        <div className="w-full max-w-sm">
            <div className="flex justify-center items-center gap-2 mb-8">
                <LogoIcon className="w-8 h-8 text-indigo-600"/>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
                    Liston
                </h1>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={isLoginView ? 'login' : 'signup'}
                        variants={formVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-slate-100 mb-1">
                            {isLoginView ? 'Welcome Back!' : 'Create Account'}
                        </h2>
                        <p className="text-center text-slate-500 dark:text-slate-400 mb-6">
                           {isLoginView ? 'Please sign in to continue.' : 'Get started with your new account.'}
                        </p>
                        <form onSubmit={handleAuthAction} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1" htmlFor="email">Email Address</label>
                                <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1" htmlFor="password">Password</label>
                                <div className="relative">
                                    <input id="password" type={isPasswordVisible ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                                    <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                        {isPasswordVisible ? <EyeSlashIcon className="h-5 w-5"/> : <EyeIcon className="h-5 w-5"/>}
                                    </button>
                                </div>
                            </div>
                            {!isLoginView && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1" htmlFor="confirm-password">Confirm Password</label>
                                    <input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                                </div>
                            )}

                             <AnimatePresence>
                                {error && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="text-sm text-rose-500 text-center"
                                    >
                                        {error}
                                    </motion.p>
                                )}
                            </AnimatePresence>

                            <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 transition-transform active:scale-95">
                                {isLoginView ? 'Log In' : 'Sign Up'}
                            </button>
                        </form>
                    </motion.div>
                </AnimatePresence>

                 <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-slate-300 dark:border-slate-700" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="bg-white dark:bg-slate-900 px-2 text-slate-500 dark:text-slate-400">
                        Or {isLoginView ? 'sign in' : 'sign up'} with
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        className="w-full inline-flex justify-center items-center gap-2 py-2.5 px-4 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                    >
                        <GoogleIcon className="w-5 h-5" />
                        <span>Google</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSocialLogin('facebook')}
                        className="w-full inline-flex justify-center items-center gap-2 py-2.5 px-4 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                    >
                        <FacebookIcon className="w-5 h-5" />
                        <span>Facebook</span>
                    </button>
                </div>
            </div>
            
            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {isLoginView ? "Don't have an account?" : "Already have an account?"}
                <button onClick={() => { setIsLoginView(!isLoginView); setError(''); }} className="ml-1 font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
                    {isLoginView ? 'Sign Up' : 'Log In'}
                </button>
            </p>
        </div>
    </div>
  );
};

export default Auth;