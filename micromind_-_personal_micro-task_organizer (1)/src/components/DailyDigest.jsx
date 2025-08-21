import React, { useState } from 'react';
import { Calendar, TrendingUp, CheckCircle2, Clock, Lightbulb, StickyNote, ArrowRight, Target } from 'lucide-react';
import { format, startOfDay, endOfDay, isToday, isYesterday, startOfWeek, endOfWeek } from 'date-fns';

const DailyDigest = ({ items, onUpdateItem, onDeleteItem }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');

  const getPeriodItems = () => {
    const now = new Date();
    
    switch (selectedPeriod) {
      case 'today':
        return items.filter(item => 
          isToday(new Date(item.createdAt))
        );
      case 'yesterday':
        return items.filter(item => 
          isYesterday(new Date(item.createdAt))
        );
      case 'week':
        const weekStart = startOfWeek(now);
        const weekEnd = endOfWeek(now);
        return items.filter(item => {
          const itemDate = new Date(item.createdAt);
          return itemDate >= weekStart && itemDate <= weekEnd;
        });
      default:
        return items;
    }
  };

  const periodItems = getPeriodItems();
  const completedItems = periodItems.filter(item => item.completed);
  const pendingItems = periodItems.filter(item => !item.completed);
  
  const categoryStats = ['task', 'idea', 'reminder', 'note'].map(category => ({
    category,
    total: periodItems.filter(item => item.category === category).length,
    completed: periodItems.filter(item => item.category === category && item.completed).length
  }));

  const completionRate = periodItems.length > 0 
    ? Math.round((completedItems.length / periodItems.length) * 100) 
    : 0;

  const categoryIcons = {
    task: Clock,
    idea: Lightbulb,
    reminder: Calendar,
    note: StickyNote
  };

  const categoryColors = {
    task: 'from-blue-500 to-blue-600',
    idea: 'from-yellow-500 to-orange-500',
    reminder: 'from-green-500 to-green-600',
    note: 'from-purple-500 to-purple-600'
  };

  const promoteToProject = (item) => {
    // In a real app, this would export to external tools
    const projectData = {
      title: item.text,
      category: item.category,
      createdAt: item.createdAt,
      dueDate: item.dueDate
    };
    
    // Simulate export (could integrate with Notion, Trello, etc.)
    console.log('Promoting to project:', projectData);
    
    // Mark as promoted
    onUpdateItem(item.id, { promoted: true });
  };

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          Daily Digest
        </h2>
        
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'today', label: 'Today' },
            { key: 'yesterday', label: 'Yesterday' },
            { key: 'week', label: 'This Week' }
          ].map(period => (
            <button
              key={period.key}
              onClick={() => setSelectedPeriod(period.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedPeriod === period.key
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-white/70 dark:bg-gray-700/70 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Completion Rate</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Tasks finished</p>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{completionRate}%</span>
            <span className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              ({completedItems.length}/{periodItems.length})
            </span>
          </div>
        </div>

        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Total Captured</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Ideas & tasks</p>
            </div>
          </div>
          <span className="text-3xl font-bold text-gray-900 dark:text-white">{periodItems.length}</span>
        </div>

        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Pending</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Still to do</p>
            </div>
          </div>
          <span className="text-3xl font-bold text-gray-900 dark:text-white">{pendingItems.length}</span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Category Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categoryStats.map(stat => {
            const Icon = categoryIcons[stat.category];
            const completionPercent = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
            
            return (
              <div key={stat.category} className="text-center">
                <div className={`inline-flex p-3 bg-gradient-to-r ${categoryColors[stat.category]} rounded-xl mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">{stat.category}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.completed}/{stat.total} ({completionPercent}%)
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div
                    className={`bg-gradient-to-r ${categoryColors[stat.category]} h-2 rounded-full transition-all`}
                    style={{ width: `${completionPercent}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Promote to Projects */}
      {pendingItems.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <ArrowRight className="w-5 h-5" />
            Promote to Projects
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Turn your micro-tasks into bigger projects or export to your favorite tools.
          </p>
          
          <div className="space-y-3">
            {pendingItems.filter(item => !item.promoted).slice(0, 5).map(item => {
              const Icon = categoryIcons[item.category];
              
              return (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className={`p-2 bg-gradient-to-r ${categoryColors[item.category]} rounded-lg`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="flex-1 text-gray-900 dark:text-white">{item.text}</span>
                  <button
                    onClick={() => promoteToProject(item)}
                    className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors"
                  >
                    Promote
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {periodItems.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {periodItems.slice(0, 10).map(item => {
              const Icon = categoryIcons[item.category];
              
              return (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className={`p-2 bg-gradient-to-r ${categoryColors[item.category]} rounded-lg`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className={`text-gray-900 dark:text-white ${item.completed ? 'line-through opacity-60' : ''}`}>
                      {item.text}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(item.createdAt), 'h:mm a')} • {item.category}
                    </p>
                  </div>
                  {item.completed && (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {periodItems.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No activity for this period</p>
          <p className="text-sm">Start capturing thoughts to see your digest!</p>
        </div>
      )}
    </div>
  );
};

export default DailyDigest;