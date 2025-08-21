import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, AlertTriangle, CheckCircle, Apple, Beef, Milk, Cookie } from 'lucide-react';
import { formatDistanceToNow, differenceInDays, isPast, addDays } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';

const HomeMode = () => {
  const [groceries, setGroceries] = useLocalStorage('pocket-waiter-groceries', []);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [newGrocery, setNewGrocery] = useState({
    name: '',
    category: 'produce',
    quantity: 1,
    expiryDate: ''
  });

  const categories = {
    produce: { icon: Apple, color: 'from-green-500 to-green-600', label: 'Produce' },
    meat: { icon: Beef, color: 'from-red-500 to-red-600', label: 'Meat & Fish' },
    dairy: { icon: Milk, color: 'from-blue-500 to-blue-600', label: 'Dairy' },
    pantry: { icon: Cookie, color: 'from-yellow-500 to-orange-500', label: 'Pantry' }
  };

  const quickExpiryOptions = [
    { label: 'Today', days: 0 },
    { label: '3 days', days: 3 },
    { label: '1 week', days: 7 },
    { label: '2 weeks', days: 14 },
    { label: '1 month', days: 30 }
  ];

  const recipes = [
    {
      id: 1,
      name: "Quick Pasta",
      ingredients: ['pasta', 'tomato', 'cheese', 'olive oil'],
      time: '15 min'
    },
    {
      id: 2,
      name: "Chicken Stir Fry",
      ingredients: ['chicken', 'vegetables', 'soy sauce', 'rice'],
      time: '20 min'
    },
    {
      id: 3,
      name: "Scrambled Eggs",
      ingredients: ['eggs', 'milk', 'butter', 'bread'],
      time: '5 min'
    },
    {
      id: 4,
      name: "Tuna Salad",
      ingredients: ['tuna', 'lettuce', 'tomato', 'cucumber'],
      time: '10 min'
    },
    {
      id: 5,
      name: "Grilled Cheese",
      ingredients: ['bread', 'cheese', 'butter'],
      time: '8 min'
    },
    {
      id: 6,
      name: "Smoothie Bowl",
      ingredients: ['banana', 'berries', 'yogurt', 'honey'],
      time: '5 min'
    }
  ];

  const addGrocery = () => {
    if (!newGrocery.name.trim()) return;

    const grocery = {
      id: Date.now().toString(),
      name: newGrocery.name.trim(),
      category: newGrocery.category,
      quantity: newGrocery.quantity,
      expiryDate: newGrocery.expiryDate || addDays(new Date(), 7).toISOString().split('T')[0],
      addedDate: new Date().toISOString(),
      isFinished: false
    };

    setGroceries(prev => [grocery, ...prev]);
    setNewGrocery({ name: '', category: 'produce', quantity: 1, expiryDate: '' });
    setShowAddForm(false);

    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const toggleFinished = (id) => {
    setGroceries(prev => prev.map(item => 
      item.id === id ? { ...item, isFinished: !item.isFinished } : item
    ));
  };

  const deleteGrocery = (id) => {
    setGroceries(prev => prev.filter(item => item.id !== id));
  };

  const getExpiryStatus = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const daysLeft = differenceInDays(expiry, new Date());
    
    if (isPast(expiry)) {
      return { status: 'expired', color: 'text-red-600 dark:text-red-400', days: Math.abs(daysLeft) };
    } else if (daysLeft <= 1) {
      return { status: 'urgent', color: 'text-orange-600 dark:text-orange-400', days: daysLeft };
    } else if (daysLeft <= 3) {
      return { status: 'soon', color: 'text-yellow-600 dark:text-yellow-400', days: daysLeft };
    } else {
      return { status: 'fresh', color: 'text-green-600 dark:text-green-400', days: daysLeft };
    }
  };

  const getSuggestedRecipes = () => {
    const availableIngredients = groceries
      .filter(item => !item.isFinished)
      .map(item => item.name.toLowerCase());
    
    return recipes.filter(recipe => 
      recipe.ingredients.some(ingredient => 
        availableIngredients.some(available => 
          available.includes(ingredient) || ingredient.includes(available)
        )
      )
    ).slice(0, 3);
  };

  const urgentItems = groceries.filter(item => {
    const status = getExpiryStatus(item.expiryDate);
    return !item.isFinished && (status.status === 'expired' || status.status === 'urgent');
  });

  const categoryStats = Object.entries(categories).map(([key, category]) => ({
    key,
    ...category,
    count: groceries.filter(item => item.category === key && !item.isFinished).length
  }));

  return (
    <div className="space-y-6 pt-6">
      {/* Urgent Expiry Alert */}
      {urgentItems.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <h3 className="font-bold text-red-800 dark:text-red-400">Urgent: Check These Items!</h3>
          </div>
          <div className="space-y-2">
            {urgentItems.map(item => {
              const status = getExpiryStatus(item.expiryDate);
              return (
                <div key={item.id} className="flex items-center justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <span className="font-medium text-gray-900 dark:text-white">{item.name}</span>
                  <span className={`text-sm font-medium ${status.color}`}>
                    {status.status === 'expired' ? `Expired ${status.days}d ago` : `Expires today!`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Overview */}
      <div className="grid grid-cols-2 gap-4">
        {categoryStats.map(category => {
          const Icon = category.icon;
          return (
            <div key={category.key} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center">
              <div className={`inline-flex p-3 bg-gradient-to-r ${category.color} rounded-xl mb-2`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{category.count}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{category.label}</p>
            </div>
          );
        })}
      </div>

      {/* Recipe Suggestions */}
      {!showRecipes && getSuggestedRecipes().length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 dark:text-white">🍳 Quick Recipe Ideas</h3>
            <button
              onClick={() => setShowRecipes(!showRecipes)}
              className="text-sm text-orange-600 dark:text-orange-400 hover:underline"
            >
              See all recipes
            </button>
          </div>
          <div className="space-y-2">
            {getSuggestedRecipes().map(recipe => (
              <div key={recipe.id} className="flex items-center justify-between p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{recipe.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{recipe.time}</p>
                </div>
                <span className="text-xs bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200 px-2 py-1 rounded-full">
                  Available
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Recipes Modal */}
      {showRecipes && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recipe Library</h3>
            <button
              onClick={() => setShowRecipes(false)}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              ✕
            </button>
          </div>
          <div className="grid gap-3">
            {recipes.map(recipe => {
              const availableIngredients = groceries
                .filter(item => !item.isFinished)
                .map(item => item.name.toLowerCase());
              
              const hasIngredients = recipe.ingredients.some(ingredient => 
                availableIngredients.some(available => 
                  available.includes(ingredient) || ingredient.includes(available)
                )
              );

              return (
                <div key={recipe.id} className={`p-3 rounded-lg border ${
                  hasIngredients 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                    : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">{recipe.name}</h4>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{recipe.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recipe.ingredients.join(', ')}
                  </p>
                  {hasIngredients && (
                    <span className="inline-block mt-2 text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-1 rounded-full">
                      ✓ Ingredients available
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Grocery Form */}
      {showAddForm ? (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Add Grocery Item</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Item Name
              </label>
              <input
                type="text"
                value={newGrocery.name}
                onChange={(e) => setNewGrocery(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Bananas, Chicken breast"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={newGrocery.category}
                  onChange={(e) => setNewGrocery(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                >
                  {Object.entries(categories).map(([key, category]) => (
                    <option key={key} value={key}>{category.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={newGrocery.quantity}
                  onChange={(e) => setNewGrocery(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Expiry Date
              </label>
              <input
                type="date"
                value={newGrocery.expiryDate}
                onChange={(e) => setNewGrocery(prev => ({ ...prev, expiryDate: e.target.value }))}
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {quickExpiryOptions.map(option => (
                  <button
                    key={option.label}
                    onClick={() => {
                      const date = addDays(new Date(), option.days).toISOString().split('T')[0];
                      setNewGrocery(prev => ({ ...prev, expiryDate: date }));
                    }}
                    className="px-3 py-1 text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={addGrocery}
              disabled={!newGrocery.name.trim()}
              className="flex-1 touch-target bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-all"
            >
              Add Item
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="touch-target px-4 py-3 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full touch-target bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-6 px-6 rounded-2xl transition-all shadow-lg text-lg"
        >
          + Add Grocery Item
        </button>
      )}

      {/* Grocery List */}
      {groceries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your Groceries</h3>
          {groceries.map(item => {
            const Icon = categories[item.category].icon;
            const expiryStatus = getExpiryStatus(item.expiryDate);
            
            return (
              <div
                key={item.id}
                className={`bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border rounded-xl p-4 transition-all ${
                  item.isFinished 
                    ? 'opacity-50 border-gray-300 dark:border-gray-600' 
                    : expiryStatus.status === 'expired' || expiryStatus.status === 'urgent'
                      ? 'border-red-300 dark:border-red-600'
                      : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleFinished(item.id)}
                    className="text-2xl"
                  >
                    {item.isFinished ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 rounded-full"></div>
                    )}
                  </button>

                  <div className={`p-2 bg-gradient-to-r ${categories[item.category].color} rounded-lg`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>

                  <div className="flex-1">
                    <p className={`font-medium ${item.isFinished ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                      {item.name} {item.quantity > 1 && `(${item.quantity})`}
                    </p>
                    <p className={`text-sm ${expiryStatus.color}`}>
                      {expiryStatus.status === 'expired' 
                        ? `Expired ${expiryStatus.days} day${expiryStatus.days !== 1 ? 's' : ''} ago`
                        : expiryStatus.status === 'urgent'
                          ? 'Expires today!'
                          : `${expiryStatus.days} day${expiryStatus.days !== 1 ? 's' : ''} left`
                      }
                    </p>
                  </div>

                  <button
                    onClick={() => deleteGrocery(item.id)}
                    className="touch-target p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {groceries.length === 0 && !showAddForm && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Apple className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No groceries tracked</p>
          <p className="text-sm">Add items to track expiry dates and get recipe suggestions!</p>
        </div>
      )}
    </div>
  );
};

export default HomeMode;