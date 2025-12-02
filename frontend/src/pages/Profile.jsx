import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Lock, Save, Edit2, X, LogOut, Heart, Check, AlertCircle, Accessibility, Loader } from 'lucide-react';
import '../styles/Profile.css';

export default function Account() {
  const [activeTab, setActiveTab] = useState('profile');
  
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [allOptions, setAllOptions] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [isSavingAccess, setIsSavingAccess] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const [notification, setNotification] = useState(null);

  const handleLogout = () => {
    // 1. Show logout confirmation
    const confirmLogout = window.confirm("Are you sure you want to log out?");

    if (confirmLogout) {
      // 2. Clear the saved user data
      localStorage.removeItem("user");

      // 3. Redirect to the Login page (Account route)
      window.location.href = "/account";
    }
  };

  // Security for HTTPS
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // 1. Get the logged-in user
      const storedData = localStorage.getItem("user");
      
      if (!storedData) {
        setError("No user found. Please log in.");
        setIsLoading(false);
        return;
      }

      const parsedUser = JSON.parse(storedData);
      const userId = parsedUser.user.id;

      try {
        // 2. Send the ID to the backend
        const userRes = await fetch(`${API_BASE_URL}/api/user/profile/?user_id=${userId}`);
        if (!userRes.ok) throw new Error(`Server responded with ${userRes.status}`);
        const userData = await userRes.json();
      
        setUser(userData);
        setTempUser(userData);

        // 3. Get Accessibility Options
        const allOptsRes = await fetch(`${API_BASE_URL}/api/browse-games/accessibility-options/`);
        const allOptsData = await allOptsRes.json();
        setAllOptions(allOptsData);

        // 4. Get User's Selected Options
        const userOptsRes = await fetch(`${API_BASE_URL}/api/user/accessibility/?user_id=${userId}`);
        const userOptsData = await userOptsRes.json();
        setSelectedOptions(userOptsData.selected_ids || []);

        setError(null);
      } catch (err) {
        console.error("Database Connection Error:", err);
        setError(`Could not load data. Ensure Django is running at ${API_BASE_URL}.`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSaveProfile = async () => {
    try {
      // 1. Prepare to save the current user ID
      const payload = { 
        username: tempUser.username,
        email: tempUser.email,
        user_id: user.id 
      };
      
      const res = await fetch(`${API_BASE_URL}/api/user/profile/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();

      if (res.ok) {
        // 2. Update the UI state
        setUser(tempUser);
        setIsEditing(false);
        showNotification('Profile updated successfully!');

        // 3. Update LocalStorage so the change persists on refresh
        const storedData = localStorage.getItem("user");
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            // Update the stored details
            parsedData.user.username = tempUser.username;
            parsedData.user.email = tempUser.email;
            localStorage.setItem("user", JSON.stringify(parsedData));
        }

      } else {
        // Show the specific error from the backend
        showNotification(data.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      showNotification('Error saving profile');
    }
  };

  // Toggle selection of accessibility option
  const toggleAccessibilityOption = (id) => {
    if (selectedOptions.includes(id)) {
      setSelectedOptions(selectedOptions.filter(item => item !== id));
    } else {
      setSelectedOptions([...selectedOptions, id]);
    }
  };

  const handleSaveAccessibility = async () => {
    setIsSavingAccess(true);
    try {
        const res = await fetch(`${API_BASE_URL}/api/user/accessibility/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: user.id,
                accessibility_ids: selectedOptions
            })
        });

        if (res.ok) {
            showNotification("Accessibility needs saved successfully!");
        } else {
            showNotification("Failed to save settings.");
        }
    } catch (e) {
        showNotification("Network error while saving.");
    } finally {
        setIsSavingAccess(false);
    }
  };

  const handleCancelEdit = () => {
    setTempUser(user);
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    // 1. Confirmation for delete account
    const isConfirmed = window.confirm(
      "Are you sure you want to delete your account?\n\nThis action cannot be undone. All your details and settings will be lost permanently."
    );

    if (!isConfirmed) return;

    try {
      // 2. Send Delete request to backend
      const res = await fetch(`${API_BASE_URL}/api/user/profile/`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id })
      });

      if (res.ok) {
        // 3. Clear storage and redirect
        alert("Your account has been deleted.");
        localStorage.removeItem("user");
        window.location.href = "/account";
      } else {
        const data = await res.json();
        showNotification(data.error || "Failed to delete account");
      }
    } catch (err) {
      console.error(err);
      showNotification("Connection error occurred.");
    }
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="font-medium text-gray-600">Loading your account...</p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn btn-primary w-full"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="account">
      
      {/* Top Header */}
      <div className="account-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Account Settings</h1>
            <p>Manage your profile, preferences, and security.</p>
          </div>
          <div className="user-welcome">
            <p className="text-sm font-semibold text-gray-900">Welcome back,</p>
            <p className="username-highlight">{user?.username}</p>
          </div>
        </div>
      </div>

      {/* Main Layout Container */}
      <div className="account-container">
        
        {/* Sidebar Navigation */}
        <aside className="account-sidebar">
          <nav className="sidebar-nav" aria-label="Account sections">
            <div className="nav-group">
              <button
                onClick={() => setActiveTab('profile')}
                className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              >
                <User className="w-5 h-5" />
                Account Details
              </button>
              <button
                onClick={() => setActiveTab('accessibility')}
                className={`nav-btn ${activeTab === 'accessibility' ? 'active' : ''}`}
              >
                <Heart className="w-5 h-5" />
                Accessibility Needs
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`nav-btn ${activeTab === 'security' ? 'active' : ''}`}
              >
                <Shield className="w-5 h-5" />
                Security
              </button>

              {/* LOG OUT BUTTON */}
              <div className="logout-section">
                <button
                  onClick={handleLogout}
                  className="nav-btn logout"
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" />
                  Log Out
                </button>
              </div>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="account-main">
          
          {/* Notification Toast */}
          {notification && (
            <div className="fixed top-24 right-8 bg-gray-900 text-white px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-bounce-in">
              <div className="bg-green-500 rounded-full p-1">
                <Check className="w-3 h-3 text-white" />
              </div>
              <span className="font-medium">{notification}</span>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && user && (
            <div className="content-card">
              <div className="card-header">
                <div>
                  <h2>Profile Information</h2>
                  <p className="text-gray-500 mt-1">Manage your public profile and contact info.</p>
                </div>
                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn btn-secondary"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Profile
                  </button>
                )}
              </div>
              
              <div className="card-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Username</label>
                    <div className="input-wrapper">
                      <div className="input-icon">
                        <User className="h-5 w-5" />
                      </div>
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={isEditing ? tempUser.username : user.username}
                        onChange={(e) => setTempUser({...tempUser, username: e.target.value})}
                        className={`form-input ${isEditing ? 'editable' : ''}`}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-wrapper">
                      <div className="input-icon">
                        <Mail className="h-5 w-5" />
                      </div>
                      <input
                        type="email"
                        disabled={!isEditing}
                        value={isEditing ? tempUser.email : user.email}
                        onChange={(e) => setTempUser({...tempUser, email: e.target.value})}
                        className={`form-input ${isEditing ? 'editable' : ''}`}
                      />
                    </div>
                  </div>
                </div>

                <div className="info-box">
                  <div className="info-icon-wrapper">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-blue-900">Account Type</h3>
                    <p className="text-sm text-blue-700 mt-1">
                      You are currently logged in as a <span className="font-bold">{user.isAdmin ? 'Administrator' : 'Standard User'}</span>.
                    </p>
                  </div>
                </div>

                {isEditing && (
                  <div className="action-buttons">
                    <button
                      onClick={handleSaveProfile}
                      className="btn btn-save"
                    >
                      <Save className="w-5 h-5" />
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="btn btn-edit"
                    >
                      <X className="w-5 h-5" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACCESSIBILITY TAB */}
          {activeTab === 'accessibility' && (
            <div className="content-card">
              <div className="card-header">
                <div>
                  <h2>Accessibility Needs</h2>
                  <p className="text-gray-500 mt-1">Select the options that apply to you. We'll save these to help personalise your experience.</p>
                </div>
              </div>
              
              <div className="card-body">
                {allOptions.length === 0 ? (
                    <p>No options available to select.</p>
                ) : (
                    <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}> 
                        {allOptions.map(option => {
                            const isSelected = selectedOptions.includes(option.accessibility_id);
                            return (
                                <button
                                    key={option.accessibility_id}
                                    onClick={() => toggleAccessibilityOption(option.accessibility_id)}
                                    className={`btn ${isSelected ? 'btn-save' : 'btn-edit'}`}
                                    style={{ justifyContent: 'space-between', padding: '1rem' }}
                                >
                                    <span>{option.accessibility_name}</span>
                                    {isSelected && <Check className="w-5 h-5" />}
                                </button>
                            )
                        })}
                    </div>
                )}

                <div className="action-buttons">
                    <button 
                        onClick={handleSaveAccessibility} 
                        className="btn btn-save"
                        disabled={isSavingAccess}
                    >
                        {isSavingAccess ? 'Saving...' : 'Save Preferences'}
                    </button>
                </div>
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="content-card">
              <div className="card-header">
                <h2>Security Settings</h2>
                <p className="text-gray-500 mt-1">Manage your password and account protection.</p>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  <div style={{ background: '#ffedd5', padding: '0.75rem', borderRadius: '0.75rem' }}>
                    <Lock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 className="text-lg font-bold text-gray-900">Password</h3>
                    <p className="text-gray-500 mt-1">To change your password, please contact your administrator.</p>
                  </div>
                </div>
                
                <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #f3f4f6' }}>
                  <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '1rem', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <h3 className="font-bold text-red-700">Warning</h3>
                    </div>
                    <p className="text-sm text-red-600/80 mb-6">
                      Deleting your account is permanent. All your details and settings will be wiped immediately.
                    </p>
                    <button onClick={handleDeleteAccount} className="btn btn-warning-outline">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}