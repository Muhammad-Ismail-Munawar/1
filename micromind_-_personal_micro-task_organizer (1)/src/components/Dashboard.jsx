import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, Lightbulb, StickyNote, Calendar, Trash2, Edit3 } from 'lucide-react';
import { format, isToday, isTomorrow, isPast } from 'date-fns';

const Dashboard = ({ items, onUpdateItem, onDeleteItem, onToggleComplete }) => {
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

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

  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'active') return !item.completed;
    if (filter === 'completed') return item.completed;
    return item.category === filter;
  });

  const recentItems = filteredItems.slice(0, 5);
  const urgentItems = items.filter(item => 
    !item.completed && 
    item.dueDate && 
    (isToday(new Date(item.dueDate)) || isPast(new Date(item.dueDate)))
  );

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const saveEdit = (id) => {
    onUpdateItem(id, { text: editText });
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const formatDueDate = (dateString) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d');
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(categoryIcons).map(([category, Icon]) => {
          const count = items.filter(item => item.category === category && !item.completed).length;
          return (
            <div
              key={category}
              className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-4 text-center"
            >
              <div className={`inline-flex p-3 bg-gradient-to-r ${categoryColors[category]} rounded-xl mb-2`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{category}s</p>
            </div>
          );
        })}
      </div>

      {/* Urgent Items */}
      {urgentItems.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl p-4">
          <h3 className="font-semibold text-red-800 dark:text-red-400 mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Urgent ({urgentItems.length})
          </h3>
          <div className="space-y-2">
            {urgentItems.map(item => (
              <div key={item.id} className="flex items-center gap-3 p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <button
                  onClick={() => onToggleComplete(item.id)}
                  className="text-red-500 hover:text-red-600"
                >
                  <Circle className="w-5 h-5" />
                </button>
                <span className="flex-1 text-sm text-gray-800 dark:text-gray-200">{item.text}</span>
                <span className="text-xs text-red-600 dark:text-red-400">
                  {formatDueDate(item.dueDate)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'completed', 'task', 'idea', 'reminder', 'note'].map(filterType => (
          <button
            key={filterType}
            onClick={() => setFilter(filterType)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === filterType
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white/70 dark:bg-gray-800/70 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700'
            }`}
          >
            {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
          </button>
        ))}
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <StickyNote className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">No items yet</p>
            <p className="text-sm">Use Quick Capture to add your first thought!</p>
          </div>
        ) : (
          filteredItems.map(item => {
            const Icon = categoryIcons[item.category];
            const isEditing = editingId === item.id;
            
            return (
              <div
                key={item.id}
                className={`bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 rounded-xl p-4 transition-all hover:shadow-md ${
                  item.completed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleComplete(item.id)}
                    className={`mt-1 transition-colors ${
                      item.completed
                        ? 'text-green-500 hover:text-green-600'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className={`inline-flex p-2 bg-gradient-to-r ${categoryColors[item.category]} rounded-lg`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                          rows="2"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(item.id)}
                            className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-3 py-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className={`text-gray-900 dark:text-white ${item.completed ? 'line-through' : ''}`}>
                          {item.text}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                          <span className="capitalize">{item.category}</span>
                          {item.dueDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDueDate(item.dueDate)}
                            </span>
                          )}
                          <span>{format(new Date(item.createdAt), 'MMM d, h:mm a')}</span>
                        </div>
                      </>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(item)}
                        className="p-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Dashboard;