import React, { useState, useEffect } from 'react';
import { Moon, Sun, UtensilsCrossed } from 'lucide-react';
import RestaurantMode from './components/RestaurantMode';
import HomeMode from './components/HomeMode';
import OrderMode from './components/OrderMode';
import { useLocalStorage } from './hooks/useLocalStorage';

function App() {
  const [darkMode, setDarkMode] = useLocalStorage('pocket-waiter-dark-mode', false);
  const [activeTab, setActiveTab] = useState('restaurant');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const tabs = [
    { id: 'restaurant', label: 'Restaurant', emoji: '🍽️' },
    { id: 'home', label: 'Home', emoji: '🏠' },
    { id: 'order', label: 'Order', emoji: '📞' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-orange-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-orange-200/50 dark:border-gray-700/50 sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl shadow-lg">
              <UtensilsCrossed className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pocket Waiter</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Your dining companion</p>
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="touch-target p-3 bg-white/70 dark:bg-gray-800/70 hover:bg-white dark:hover:bg-gray-700 rounded-xl shadow-sm transition-all"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-yellow-500" />
            ) : (
              <Moon className="w-5 h-5 text-gray-600" />
            )}
          </button>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border-b border-orange-200/50 dark:border-gray-700/50 sticky top-[88px] z-40">
        <div className="max-w-md mx-auto px-4">
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1 m-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 touch-target px-4 py-3 text-sm font-semibold rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-gray-600 text-orange-600 dark:text-orange-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400'
                }`}
              >
                <span className="text-lg">{tab.emoji}</span>
                <div className="text-xs mt-1">{tab.label}</div>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 pb-6">
        <div className="slide-in">
          {activeTab === 'restaurant' && <RestaurantMode />}
          {activeTab === 'home' && <HomeMode />}
          {activeTab === 'order' && <OrderMode />}
        </div>
      </main>
    </div>
  );
}

export default App;