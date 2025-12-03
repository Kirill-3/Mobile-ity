import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Lock, Save, Edit2, X, LogOut, Heart, Check, AlertCircle, Accessibility, Loader } from 'lucide-react';
import '../styles/Profile.css';

/**
 * @file Profile.jsx
 * @description The user dashboard component allowing management of account details, 
 * accessibility preferences, and security settings.
 */

/**
 * Account Component (Default Export)
 * * Renders the main user settings page with a tabbed interface.
 * * Features:
 * - Profile: View and edit username/email.
 * - Accessibility: Toggle and save specific accessibility needs (visual/audio aids).
 * - Security: Information on password management and account deletion.
 * * @component
 * @returns {JSX.Element} The rendered Account page.
 */
export default function Account() {
  // --- State Management ---
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState(null); // The source of truth from DB
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Accessibility Data
  const [allOptions, setAllOptions] = useState([]); // List of available options from API
  const [selectedOptions, setSelectedOptions] = useState([]); // User's specific selections
  const [isSavingAccess, setIsSavingAccess] = useState(false);

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState(null); // Temporary state for form inputs
  
  // UI Feedback States
  const [notification, setNotification] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  /**
   * Triggers the logout confirmation modal.
   */
  const handleLogout = () => {
    setShowLogoutModal(true);
  };
  
  /**
   * Finalizes the logout process.
   * Clears localStorage and redirects the user to the login landing page.
   */
  const confirmLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/account";
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  /**
   * Effect Hook: Data Fetching
   * Fetches user profile, available accessibility options, and user preferences on mount.
   * Redirects or sets error if no user is found in localStorage.
   */
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const storedData = localStorage.getItem("user");
      
      if (!storedData) {
        setError("No user found. Please log in.");
        setIsLoading(false);
        return;
      }

      const parsedUser = JSON.parse(storedData);
      const userId = parsedUser.user.id;

      try {
        // 1. Fetch User Profile
        const userRes = await fetch(`${API_BASE_URL}/api/user/profile/?user_id=${userId}`);
        if (!userRes.ok) throw new Error(`Server responded with ${userRes.status}`);
        const userData = await userRes.json();
        setUser(userData);
        setTempUser(userData);

        // 2. Fetch System Accessibility Options
        const allOptsRes = await fetch(`${API_BASE_URL}/api/browse-games/accessibility-options/`);
        const allOptsData = await allOptsRes.json();
        setAllOptions(allOptsData);

        // 3. Fetch User's Selected Accessibility Options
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
  }, [activeTab]);

  /**
   * Submits updated user profile data (username/email) to the backend.
   * Updates localStorage on success to persist changes across reloads.
   */
  const handleSaveProfile = async () => {
    try {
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
        setUser(tempUser);
        setIsEditing(false);
        showNotification('Profile updated successfully!');
        
        // Update LocalStorage to match new DB state
        const storedData = localStorage.getItem("user");
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            parsedData.user.username = tempUser.username;
            parsedData.user.email = tempUser.email;
            localStorage.setItem("user", JSON.stringify(parsedData));
        }
      } else {
        showNotification(data.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      showNotification('Error saving profile');
    }
  };

  /**
   * Toggles the selection state of a specific accessibility option ID.
   * @param {number} id - The accessibility_id to toggle.
   */
  const toggleAccessibilityOption = (id) => {
    if (selectedOptions.includes(id)) {
      setSelectedOptions(selectedOptions.filter(item => item !== id));
    } else {
      setSelectedOptions([...selectedOptions, id]);
    }
  };

  /**
   * Saves the current list of selected accessibility options to the backend.
   */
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

  /**
   * Cancels profile editing mode and reverts input fields to the original user data.
   */
  const handleCancelEdit = () => {
    setTempUser(user);
    setIsEditing(false);
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  /**
   * Permanently deletes the user's account via API.
   * On success, clears session storage and redirects to the account page.
   */
  const confirmDeleteAccount = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/user/profile/`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id })
      });
      if (res.ok) {
        localStorage.removeItem("user");
        window.location.href = "/account";
      } else {
        const data = await res.json();
        showNotification(data.error || "Failed to delete account");
        setShowDeleteModal(false);
      }
    } catch (err) {
      console.error(err);
      showNotification("Connection error occurred.");
      setShowDeleteModal(false);
    }
  };

  /**
   * Displays a temporary notification toast message.
   * @param {string} msg - The message to display.
   */
  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Render Logic: Loading & Error States ---

  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="font-medium text-gray-600">Loading your account...</p>
      </div>
    );
  }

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

  // --- Render Logic: Main Content ---
  return (
    <div className="account">
      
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
          
          {/* Toast Notification */}
          {notification && (
            <div className="notification"
              style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, backgroundColor: '#111827', color: 'white', padding: '1rem 1.5rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}>
              <div style={{ backgroundColor: '#22c55e', borderRadius: '9999px', padding: '0.25rem', display: 'flex' }}>
                <Check className="w-3 h-3 text-white" />
              </div>
              <span className="font-medium">{notification}</span>
            </div>
          )}

          {/* TAB: Profile Information */}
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

          {/* TAB: Accessibility Options */}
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

          {/* TAB: Security Settings */}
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

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal">
          <div className="logout-modal-content">
            <h3>Log Out</h3>
            <p>Are you sure you want to log out?</p>
            <div className="logout-modal-actions">
              <button 
                className="modal-btn cancel-btn" 
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-btn confirm-btn" 
                onClick={confirmLogout}
              >
                Log Off
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="logout-modal">
          <div className="logout-modal-content">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
              <AlertCircle className="w-12 h-12 text-red-600" />
              <h3>Delete Account?</h3>
            </div>
            <p>
              Are you sure you want to delete your account? <br/>
              <strong>This action cannot be undone.</strong> All your details and settings will be lost permanently.
            </p>
            <div className="logout-modal-actions">
              <button 
                className="modal-btn cancel-btn" 
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-btn delete-btn"
                onClick={confirmDeleteAccount}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}