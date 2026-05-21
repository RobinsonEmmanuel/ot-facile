import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Alert, User, ScreenType } from './types';
import { INITIAL_ALERTS, CURRENT_USER } from './data';
import { migrateAlerts, migrateUser } from './migrateStorage';
import LoginScreen from './components/LoginScreen';
import DashboardScreen from './components/DashboardScreen';
import EditScreen from './components/EditScreen';
import CompleteScreen from './components/CompleteScreen';

export default function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('ot_facile_logged_in');
    return saved === 'true';
  });

  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('ot_facile_user');
    return saved ? migrateUser(JSON.parse(saved)) : CURRENT_USER;
  });

  const [alerts, setAlerts] = useState<Alert[]>(() => {
    const saved = localStorage.getItem('ot_facile_alerts');
    return saved ? migrateAlerts(JSON.parse(saved)) : INITIAL_ALERTS;
  });

  const [currentScreen, setCurrentScreen] = useState<ScreenType>(() => {
    const savedStatus = localStorage.getItem('ot_facile_logged_in');
    return savedStatus === 'true' ? 'dashboard' : 'login';
  });

  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);

  // Synchronize with LocalStorage for flawless demonstration persistence
  useEffect(() => {
    localStorage.setItem('ot_facile_logged_in', String(loggedIn));
  }, [loggedIn]);

  useEffect(() => {
    localStorage.setItem('ot_facile_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('ot_facile_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    setAlerts(prev => {
      const cleaned = migrateAlerts(prev);
      return cleaned.length !== prev.length ? cleaned : prev;
    });
  }, []);

  const handleLoginSuccess = (email: string) => {
    const updatedUser = { ...user, email };
    setUser(updatedUser);
    setLoggedIn(true);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setCurrentScreen('login');
    // Keep alerts data or allow complete reinitialisation of mock
  };

  const handleEditAlert = (alertId: string) => {
    setEditingAlertId(alertId);
    setCurrentScreen('edit');
  };

  const handleCompleteAlert = (alertId: string) => {
    setEditingAlertId(alertId);
    setCurrentScreen('complete');
  };

  const handleSaveAlert = (updatedAlert: Alert) => {
    const updated = alerts.map(a => a.id === updatedAlert.id ? updatedAlert : a);
    setAlerts(updated);
    setEditingAlertId(null);
    setCurrentScreen('dashboard');
  };

  const handleUpdateAlerts = (newAlerts: Alert[]) => {
    setAlerts(newAlerts);
  };

  const editingAlert = alerts.find(a => a.id === editingAlertId) || null;

  return (
    <div className="relative min-h-screen font-sans bg-[#0d0f36]">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: LOGIN COMPONENT */}
        {currentScreen === 'login' && (
          <motion.div 
            key="login" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LoginScreen onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        )}

        {/* VIEW 2: SWIPE/MATCH UPDATES DASHBOARD */}
        {currentScreen === 'dashboard' && (
          <motion.div 
            key="dashboard" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <DashboardScreen
              user={user}
              alerts={alerts}
              onLogout={handleLogout}
              onEditAlert={handleEditAlert}
              onCompleteAlert={handleCompleteAlert}
              onUpdateAlerts={handleUpdateAlerts}
              onUpdateUser={setUser}
            />
          </motion.div>
        )}

        {/* VIEW 3: FULL EDIT ALERTS FORM */}
        {currentScreen === 'edit' && editingAlert && (
          <motion.div 
            key="edit" 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-brand-surface-light"
          >
            <EditScreen
              user={user}
              alert={editingAlert}
              onBack={() => {
                setEditingAlertId(null);
                setCurrentScreen('dashboard');
              }}
              onSave={handleSaveAlert}
            />
          </motion.div>
        )}

        {/* VIEW 4: COMPLETE MISSING ALERTS FORM */}
        {currentScreen === 'complete' && editingAlert && (
          <motion.div 
            key="complete" 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-brand-surface-light"
          >
            <CompleteScreen
              user={user}
              alert={editingAlert}
              onBack={() => {
                setEditingAlertId(null);
                setCurrentScreen('dashboard');
              }}
              onSave={handleSaveAlert}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
