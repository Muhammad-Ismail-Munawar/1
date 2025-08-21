import React, { useState, useEffect } from 'react';
import { Clock, Users, Play, Pause, RotateCcw, Share2, CheckCircle, MapPin } from 'lucide-react';
import { formatDistanceToNow, format, addMinutes } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';

const RestaurantMode = () => {
  const [timers, setTimers] = useLocalStorage('pocket-waiter-timers', []);
  const [showNewTimer, setShowNewTimer] = useState(false);
  const [newTimer, setNewTimer] = useState({
    restaurant: '',
    partySize: 2,
    estimatedWait: 30,
    location: ''
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const createTimer = () => {
    if (!newTimer.restaurant.trim()) return;

    const timer = {
      id: Date.now().toString(),
      restaurant: newTimer.restaurant,
      partySize: newTimer.partySize,
      estimatedWait: newTimer.estimatedWait,
      location: newTimer.location,
      startTime: new Date().toISOString(),
      isActive: true,
      isSeated: false,
      shareCode: generateShareCode()
    };

    setTimers(prev => [timer, ...prev]);
    setNewTimer({ restaurant: '', partySize: 2, estimatedWait: 30, location: '' });
    setShowNewTimer(false);

    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const generateShareCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const toggleTimer = (id) => {
    setTimers(prev => prev.map(timer => 
      timer.id === id ? { ...timer, isActive: !timer.isActive } : timer
    ));
  };

  const markSeated = (id) => {
    setTimers(prev => prev.map(timer => 
      timer.id === id ? { ...timer, isSeated: true, seatedAt: new Date().toISOString() } : timer
    ));
    
    // Haptic feedback for success
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  };

  const deleteTimer = (id) => {
    setTimers(prev => prev.filter(timer => timer.id !== id));
  };

  const shareTimer = async (timer) => {
    const shareData = {
      title: `${timer.restaurant} Wait Time`,
      text: `We're waiting at ${timer.restaurant} for a table of ${timer.partySize}. Share code: ${timer.shareCode}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // Fallback to clipboard
        navigator.clipboard?.writeText(shareData.text);
      }
    } else {
      navigator.clipboard?.writeText(shareData.text);
    }
  };

  const getElapsedTime = (startTime) => {
    const start = new Date(startTime);
    const elapsed = Math.floor((currentTime - start) / 1000 / 60); // minutes
    return elapsed;
  };

  const getEstimatedReady = (timer) => {
    const start = new Date(timer.startTime);
    const ready = addMinutes(start, timer.estimatedWait);
    return ready;
  };

  const getTimeStatus = (timer) => {
    const elapsed = getElapsedTime(timer.startTime);
    const estimated = timer.estimatedWait;
    
    if (elapsed < estimated) {
      return { status: 'waiting', color: 'text-blue-600 dark:text-blue-400' };
    } else if (elapsed < estimated + 15) {
      return { status: 'almost', color: 'text-yellow-600 dark:text-yellow-400' };
    } else {
      return { status: 'overdue', color: 'text-red-600 dark:text-red-400' };
    }
  };

  return (
    <div className="space-y-6 pt-6">
      {/* Active Timers */}
      {timers.length > 0 && (
        <div className="space-y-4">
          {timers.map(timer => {
            const elapsed = getElapsedTime(timer.startTime);
            const estimatedReady = getEstimatedReady(timer);
            const timeStatus = getTimeStatus(timer);
            
            return (
              <div
                key={timer.id}
                className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 rounded-2xl p-6 shadow-lg ${
                  timer.isSeated 
                    ? 'border-green-300 dark:border-green-600' 
                    : timer.isActive 
                      ? timeStatus.status === 'overdue' 
                        ? 'border-red-300 dark:border-red-600 pulse-orange' 
                        : 'border-orange-300 dark:border-orange-600'
                      : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                {timer.isSeated ? (
                  <div className="text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Seated at {timer.restaurant}!
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Waited {elapsed} minutes • Party of {timer.partySize}
                    </p>
                    <button
                      onClick={() => deleteTimer(timer.id)}
                      className="mt-4 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-xl transition-all"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                          {timer.restaurant}
                        </h3>
                        {timer.location && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {timer.location}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => shareTimer(timer)}
                          className="touch-target p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all"
                        >
                          <Share2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => toggleTimer(timer.id)}
                          className={`touch-target p-2 rounded-lg transition-all ${
                            timer.isActive
                              ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-900/50'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                        >
                          {timer.isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Elapsed</span>
                        </div>
                        <p className={`text-2xl font-bold ${timeStatus.color}`}>
                          {elapsed}m
                        </p>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Party</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {timer.partySize}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 mb-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        Started waiting at {format(new Date(timer.startTime), 'h:mm a')}
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        Estimated ready: {format(estimatedReady, 'h:mm a')} ({timer.estimatedWait}m wait)
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Share code: {timer.shareCode}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => markSeated(timer.id)}
                        className="flex-1 touch-target bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg"
                      >
                        We're Seated! 🎉
                      </button>
                      <button
                        onClick={() => deleteTimer(timer.id)}
                        className="touch-target p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                      >
                        <RotateCcw className="w-5 h-5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Timer Form */}
      {showNewTimer ? (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-orange-200 dark:border-gray-700 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Start Wait Timer</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Restaurant Name
              </label>
              <input
                type="text"
                value={newTimer.restaurant}
                onChange={(e) => setNewTimer(prev => ({ ...prev, restaurant: e.target.value }))}
                placeholder="e.g., Joe's Diner"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white text-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Location (optional)
              </label>
              <input
                type="text"
                value={newTimer.location}
                onChange={(e) => setNewTimer(prev => ({ ...prev, location: e.target.value }))}
                placeholder="e.g., Downtown, Mall"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Party Size
                </label>
                <select
                  value={newTimer.partySize}
                  onChange={(e) => setNewTimer(prev => ({ ...prev, partySize: parseInt(e.target.value) }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                >
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Est. Wait (min)
                </label>
                <select
                  value={newTimer.estimatedWait}
                  onChange={(e) => setNewTimer(prev => ({ ...prev, estimatedWait: parseInt(e.target.value) }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                >
                  {[10,15,20,25,30,45,60,75,90,120].map(n => (
                    <option key={n} value={n}>{n}m</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={createTimer}
              disabled={!newTimer.restaurant.trim()}
              className="flex-1 touch-target bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg"
            >
              Start Timer ⏰
            </button>
            <button
              onClick={() => setShowNewTimer(false)}
              className="touch-target px-4 py-3 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowNewTimer(true)}
          className="w-full touch-target bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 px-6 rounded-2xl transition-all shadow-lg text-lg"
        >
          + Start Restaurant Timer
        </button>
      )}

      {timers.length === 0 && !showNewTimer && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Clock className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No active wait timers</p>
          <p className="text-sm">Track your restaurant wait times and share with friends!</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantMode;