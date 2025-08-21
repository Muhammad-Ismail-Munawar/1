import React, { useState } from 'react';
import { Plus, Phone, Star, Edit3, Trash2, MapPin, Clock } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const OrderMode = () => {
  const [favorites, setFavorites] = useLocalStorage('pocket-waiter-favorites', []);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newFavorite, setNewFavorite] = useState({
    name: '',
    phone: '',
    cuisine: '',
    location: '',
    notes: '',
    rating: 5
  });

  const cuisineTypes = [
    'Pizza', 'Chinese', 'Italian', 'Mexican', 'Indian', 'Thai', 
    'Japanese', 'American', 'Mediterranean', 'Burger', 'Sandwich', 'Other'
  ];

  const addFavorite = () => {
    if (!newFavorite.name.trim() || !newFavorite.phone.trim()) return;

    const favorite = {
      id: Date.now().toString(),
      ...newFavorite,
      name: newFavorite.name.trim(),
      phone: newFavorite.phone.trim(),
      lastOrdered: null,
      orderCount: 0
    };

    if (editingId) {
      setFavorites(prev => prev.map(fav => 
        fav.id === editingId ? { ...fav, ...newFavorite } : fav
      ));
      setEditingId(null);
    } else {
      setFavorites(prev => [favorite, ...prev]);
    }

    setNewFavorite({ name: '', phone: '', cuisine: '', location: '', notes: '', rating: 5 });
    setShowAddForm(false);

    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const deleteFavorite = (id) => {
    setFavorites(prev => prev.filter(fav => fav.id !== id));
  };

  const startEdit = (favorite) => {
    setNewFavorite(favorite);
    setEditingId(favorite.id);
    setShowAddForm(true);
  };

  const callRestaurant = (favorite) => {
    // Update last ordered and count
    setFavorites(prev => prev.map(fav => 
      fav.id === favorite.id 
        ? { 
            ...fav, 
            lastOrdered: new Date().toISOString(),
            orderCount: fav.orderCount + 1
          }
        : fav
    ));

    // Make the call
    window.location.href = `tel:${favorite.phone}`;
    
    // Haptic feedback for call action
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  };

  const formatPhone = (phone) => {
    // Basic phone formatting for display
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0,3)}) ${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const getRecentlyOrdered = () => {
    return favorites
      .filter(fav => fav.lastOrdered)
      .sort((a, b) => new Date(b.lastOrdered) - new Date(a.lastOrdered))
      .slice(0, 3);
  };

  const getPopularFavorites = () => {
    return favorites
      .filter(fav => fav.orderCount > 0)
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 3);
  };

  const recentlyOrdered = getRecentlyOrdered();
  const popularFavorites = getPopularFavorites();

  return (
    <div className="space-y-6 pt-6">
      {/* Quick Actions */}
      {recentlyOrdered.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Recently Ordered
          </h3>
          <div className="space-y-2">
            {recentlyOrdered.map(fav => (
              <button
                key={fav.id}
                onClick={() => callRestaurant(fav)}
                className="w-full p-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{fav.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{fav.cuisine}</p>
                  </div>
                  <Phone className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Popular Favorites */}
      {popularFavorites.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Star className="w-5 h-5" />
            Your Go-To Places
          </h3>
          <div className="grid gap-2">
            {popularFavorites.map(fav => (
              <div key={fav.id} className="flex items-center justify-between p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{fav.name}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Ordered {fav.orderCount} time{fav.orderCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <button
                  onClick={() => callRestaurant(fav)}
                  className="touch-target p-2 bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 rounded-lg hover:bg-yellow-300 dark:hover:bg-yellow-700 transition-all"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Favorite Form */}
      {showAddForm ? (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            {editingId ? 'Edit Favorite' : 'Add Takeout Favorite'}
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Restaurant Name *
              </label>
              <input
                type="text"
                value={newFavorite.name}
                onChange={(e) => setNewFavorite(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Tony's Pizza Palace"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                value={newFavorite.phone}
                onChange={(e) => setNewFavorite(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="(555) 123-4567"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Cuisine Type
                </label>
                <select
                  value={newFavorite.cuisine}
                  onChange={(e) => setNewFavorite(prev => ({ ...prev, cuisine: e.target.value }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                >
                  <option value="">Select type</option>
                  {cuisineTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Rating
                </label>
                <select
                  value={newFavorite.rating}
                  onChange={(e) => setNewFavorite(prev => ({ ...prev, rating: parseInt(e.target.value) }))}
                  className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
                >
                  {[1,2,3,4,5].map(n => (
                    <option key={n} value={n}>{'★'.repeat(n)} {n}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Location
              </label>
              <input
                type="text"
                value={newFavorite.location}
                onChange={(e) => setNewFavorite(prev => ({ ...prev, location: e.target.value }))}
                placeholder="e.g., Downtown, Near Mall"
                className="w-full touch-target px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                value={newFavorite.notes}
                onChange={(e) => setNewFavorite(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="e.g., Ask for extra sauce, They don't deliver"
                rows="2"
                className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={addFavorite}
              disabled={!newFavorite.name.trim() || !newFavorite.phone.trim()}
              className="flex-1 touch-target bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-all"
            >
              {editingId ? 'Update' : 'Add'} Favorite
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingId(null);
                setNewFavorite({ name: '', phone: '', cuisine: '', location: '', notes: '', rating: 5 });
              }}
              className="touch-target px-4 py-3 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full touch-target bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 px-6 rounded-2xl transition-all shadow-lg text-lg"
        >
          + Add Takeout Favorite
        </button>
      )}

      {/* All Favorites List */}
      {favorites.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">All Favorites</h3>
          {favorites.map(favorite => (
            <div
              key={favorite.id}
              className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {favorite.name}
                  </h4>
                  <p className="text-orange-600 dark:text-orange-400 font-medium">
                    {formatPhone(favorite.phone)}
                  </p>
                  
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {favorite.cuisine && (
                      <span className="flex items-center gap-1">
                        🍽️ {favorite.cuisine}
                      </span>
                    )}
                    {favorite.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {favorite.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      {'★'.repeat(favorite.rating)}
                    </span>
                  </div>

                  {favorite.notes && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">
                      "{favorite.notes}"
                    </p>
                  )}

                  {favorite.orderCount > 0 && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      Ordered {favorite.orderCount} time{favorite.orderCount !== 1 ? 's' : ''}
                      {favorite.lastOrdered && (
                        <span> • Last: {new Date(favorite.lastOrdered).toLocaleDateString()}</span>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => startEdit(favorite)}
                    className="touch-target p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteFavorite(favorite.id)}
                    className="touch-target p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                onClick={() => callRestaurant(favorite)}
                className="w-full touch-target bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                Call Now
              </button>
            </div>
          ))}
        </div>
      )}

      {favorites.length === 0 && !showAddForm && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Phone className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No takeout favorites yet</p>
          <p className="text-sm">Add your favorite restaurants for quick one-tap calling!</p>
        </div>
      )}
    </div>
  );
};

export default OrderMode;