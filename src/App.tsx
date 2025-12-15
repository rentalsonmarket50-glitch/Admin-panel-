import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/pages/Dashboard';
import { PropertyListing } from './components/pages/PropertyListing';
import { PropertyDetails } from './components/pages/PropertyDetails';
import { AddProperty } from './components/pages/AddProperty';
import { PropertyQueryListing } from './components/pages/PropertyQueryListing';
import { PropertyQueryDetails } from './components/pages/PropertyQueryDetails';
import { AddPropertyQuery } from './components/pages/AddPropertyQuery';
import { GeneralQueryListing } from './components/pages/GeneralQueryListing';
import { GeneralQueryDetails } from './components/pages/GeneralQueryDetails';
import { AddGeneralQuery } from './components/pages/AddGeneralQuery';
import { BrokerListing } from './components/pages/BrokerListing';
import { AddBroker } from './components/pages/AddBroker';
import { PreLaunchListing } from './components/pages/PreLaunchListing';
import { PreLaunchDetails } from './components/pages/PreLaunchDetails';
import { AddPreLaunch } from './components/pages/AddPreLaunch';
import { StaffManagement } from './components/pages/StaffManagement';
import { Profile } from './components/pages/Profile';
import { Notifications } from './components/pages/Notifications';
import { Login } from './components/pages/Login';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string>('');
  
  // User permissions based on role
  const getUserPermissions = (role: string) => {
    if (role === 'admin') {
      return {
        viewDashboard: true,
        viewProperties: true,
        addProperty: true,
        editProperty: true,
        deleteProperty: true,
        viewQueries: true,
        viewBrokers: true,
        addBroker: true,
        viewStaff: true,
        viewPreLaunch: true,
      };
    }
    // Staff permissions (can be customized per staff member)
    return {
      viewDashboard: true,
      viewProperties: true,
      addProperty: true,
      editProperty: true,
      deleteProperty: false,
      viewQueries: true,
      viewBrokers: true,
      addBroker: false,
      viewStaff: false,
      viewPreLaunch: true,
    };
  };

  const handleLogin = (email: string, password: string) => {
    // In real app, validate with backend
    // Demo credentials: admin@property.com / admin123 or staff@property.com / admin123
    
    if (email === 'admin@property.com' && password === 'admin123') {
      setIsAuthenticated(true);
      setUserRole('admin');
      localStorage.setItem('userRole', 'admin');
      localStorage.setItem('userEmail', email);
    } else if (email === 'staff@property.com' && password === 'admin123') {
      setIsAuthenticated(true);
      setUserRole('staff');
      localStorage.setItem('userRole', 'staff');
      localStorage.setItem('userEmail', email);
    } else {
      // Invalid credentials will be handled by Login component
      return;
    }
  };

  const userPermissions = getUserPermissions(userRole);

  if (!isAuthenticated) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex h-screen bg-background">
        <Sidebar 
          isOpen={sidebarOpen} 
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          permissions={userPermissions}
        />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          
          <main className="flex-1 overflow-y-auto p-6 bg-background">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/properties" element={<PropertyListing permissions={userPermissions} />} />
              <Route path="/properties/add" element={<AddProperty />} />
              <Route path="/properties/edit/:id" element={<AddProperty />} />
              <Route path="/properties/view/:id" element={<PropertyDetails />} />
              <Route path="/property-queries" element={<PropertyQueryListing />} />
              <Route path="/property-queries/add" element={<AddPropertyQuery />} />
              <Route path="/property-queries/view/:id" element={<PropertyQueryDetails />} />
              <Route path="/general-queries" element={<GeneralQueryListing />} />
              <Route path="/general-queries/add" element={<AddGeneralQuery />} />
              <Route path="/general-queries/view/:id" element={<GeneralQueryDetails />} />
              <Route path="/brokers" element={<BrokerListing />} />
              <Route path="/brokers/add" element={<AddBroker />} />
              <Route path="/pre-launch" element={<PreLaunchListing />} />
              <Route path="/pre-launch/add" element={<AddPreLaunch />} />
              <Route path="/pre-launch/edit/:id" element={<AddPreLaunch />} />
              <Route path="/pre-launch/view/:id" element={<PreLaunchDetails />} />
              {userRole === 'admin' && (
                <Route path="/staff" element={<StaffManagement />} />
              )}
              <Route path="/profile" element={<Profile />} />
              <Route path="/notifications" element={<Notifications />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}