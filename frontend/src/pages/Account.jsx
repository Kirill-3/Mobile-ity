import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Lock, Save, Edit2, X, LogOut, Heart, Check, Star, Trash2, AlertCircle, Accessibility, Loader } from 'lucide-react';

export default function Account() {
  const [activeTab, setActiveTab] = useState('profile');
  
  // State is now initialized as null/empty, waiting for DB data
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const [notification, setNotification] = useState(null);

  // CONFIGURATION:
  // This points to your local Django server. 
  // If you deploy, this might need to change to an empty string '' if served from the same origin.
  const API_BASE_URL = 'http://localhost:8000'; 

  // --- FETCH DATA FROM DJANGO API ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch User Details
        // querying 'users' table via Django
        const userRes = await fetch(`${API_BASE_URL}/api/user/profile/`);
        
        if (!userRes.ok) {
            // If we can't reach the server, throw a specific error
            throw new Error(`Server responded with ${userRes.status}`);
        }
        const userData = await userRes.json();
        
        // 2. Fetch Favorites
        // querying 'games' table via Django
        const favRes = await fetch(`${API_BASE_URL}/api/user/favorites/`);
        if (!favRes.ok) {
            throw new Error('Failed to fetch favorites');
        }
        const favData = await favRes.json();

        setUser(userData);
        setTempUser(userData);
        setFavorites(favData);
        setError(null);
      } catch (err) {
        console.error("Database Connection Error:", err);
        // Provide a more helpful error message for local development
        setError(`Could not load data. Ensure Django is running at ${API_BASE_URL} and CORS is configured.`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSaveProfile = async () => {
    try {
      // Send Update to Backend
      const res = await fetch(`${API_BASE_URL}/api/user/profile/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tempUser)
      });
      
      if (res.ok) {
        setUser(tempUser);
        setIsEditing(false);
        showNotification('Profile updated in database!');
      } else {
        showNotification('Failed to update profile');
      }
    } catch (err) {
      showNotification('Error saving profile');
    }
  };

  const handleCancelEdit = () => {
    setTempUser(user);
    setIsEditing(false);
  };

  const removeFavorite = async (gameId) => {
    // Optimistic UI update
    const previousFavorites = favorites;
    setFavorites(favorites.filter(g => g.id !== gameId));
    showNotification("Removed from favorites");

    try {
      // Notify Backend to remove from SQL
      const res = await fetch(`${API_BASE_URL}/api/user/favorites/${gameId}/`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete");
    } catch (err) {
      // Revert on failure
      setFavorites(previousFavorites);
      showNotification("Failed to remove favorite (Database Error)");
    }
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-indigo-600">
          <Loader className="w-10 h-10 animate-spin mx-auto mb-4" />
          <p className="font-medium">Loading data from database...</p>
          <p className="text-sm text-gray-500 mt-2">Connecting to {API_BASE_URL}...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-red-600 max-w-md px-6">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Connection Error</h2>
          <p className="mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-gray-900">GamePlatform</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700 hidden sm:block">
              Welcome, <span className="font-semibold">{user?.username}</span>
            </span>
            <button className="p-2 rounded-full hover:bg-gray-100 text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500" aria-label="Log out">
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Sidebar Navigation */}
          <nav className="md:col-span-3" aria-label="Account sections">
            <div role="tablist" className="space-y-1" aria-orientation="vertical">
              {['profile', 'favorites', 'security'].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    activeTab === tab 
                      ? 'bg-indigo-50 text-indigo-800 border-l-4 border-indigo-600' 
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {tab === 'profile' && <User className="w-5 h-5" />}
                  {tab === 'favorites' && <Heart className="w-5 h-5" />}
                  {tab === 'security' && <Shield className="w-5 h-5" />}
                  <span className="capitalize">{tab === 'favorites' ? 'Favorites' : tab === 'profile' ? 'Account Details' : 'Security'}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Main Content Area */}
          <main className="md:col-span-9 space-y-6">
            {notification && (
              <div role="status" aria-live="polite" className="fixed bottom-4 right-4 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2 border border-gray-800">
                <Check className="w-4 h-4 text-green-400" />
                {notification}
              </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === 'profile' && user && (
              <section className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                  </div>
                  {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm">
                      <Edit2 className="w-4 h-4" />
                      Edit Profile
                    </button>
                  )}
                </div>
                <div className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={isEditing ? tempUser.username : user.username}
                        onChange={(e) => setTempUser({...tempUser, username: e.target.value})}
                        className={`block w-full pl-10 sm:text-sm rounded-lg border py-2.5 ${isEditing ? 'border-gray-300' : 'bg-gray-50 border-transparent'}`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                      <input
                        type="email"
                        disabled={!isEditing}
                        value={isEditing ? tempUser.email : user.email}
                        onChange={(e) => setTempUser({...tempUser, email: e.target.value})}
                        className={`block w-full pl-10 sm:text-sm rounded-lg border py-2.5 ${isEditing ? 'border-gray-300' : 'bg-gray-50 border-transparent'}`}
                      />
                    </div>
                  </div>
                  {isEditing && (
                    <div className="flex gap-3 pt-4">
                      <button onClick={handleSaveProfile} className="px-4 py-2 bg-indigo-700 text-white rounded-lg">Save</button>
                      <button onClick={handleCancelEdit} className="px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* FAVORITES TAB */}
            {activeTab === 'favorites' && (
              <section className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-900">Favorite Games</h2>
                </div>
                <div className="p-0">
                  {favorites.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <Heart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-lg font-medium">No favorites found in database</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-200">
                      {favorites.map((game) => (
                        <li key={game.id} className="flex flex-col sm:flex-row p-6 hover:bg-gray-50 gap-4">
                          <div className="flex-shrink-0 w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-700 font-bold text-xl">
                            {game.title.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-bold text-gray-900">{game.title}</h3>
                              <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border">
                                {game.genre_name}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{game.description}</p>
                            <div className="flex gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                <span>{game.general_rating}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Accessibility className="w-4 h-4 text-blue-600" />
                                <span>{game.accessibility_rating}</span>
                              </div>
                              <div className="font-medium text-gray-900">
                                {game.price == 0 ? 'Free' : `£${game.price}`}
                              </div>
                            </div>
                          </div>
                          <button onClick={() => removeFavorite(game.id)} className="text-red-600 bg-red-50 p-2 rounded-lg hover:bg-red-100 h-10 w-10 flex items-center justify-center">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <section className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
                 <div className="px-6 py-5 border-b border-gray-200 bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-900">Security Settings</h2>
                </div>
                <div className="p-6">
                   <p className="text-gray-600">Security options managed via Django Auth system.</p>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}