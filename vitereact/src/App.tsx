import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import views
import UV_Landing from './components/views/UV_Landing';
import UV_Login from './components/views/UV_Login';
import UV_Register from './components/views/UV_Register';
import UV_ForgotPassword from './components/views/UV_ForgotPassword';
import UV_ResetPassword from './components/views/UV_ResetPassword';
import UV_EmailVerification from './components/views/UV_EmailVerification';
import UV_Dashboard from './components/views/UV_Dashboard';
import UV_UserAccount from './components/views/UV_UserAccount';
import UV_SearchResults from './components/views/UV_SearchResults';
import UV_PropertyDetail from './components/views/UV_PropertyDetail';
import UV_SavedProperties from './components/views/UV_SavedProperties';
import UV_UserInquiries from './components/views/UV_UserInquiries';
import UV_Contact from './components/views/UV_Contact';
import UV_Privacy from './components/views/UV_Privacy';
import UV_Terms from './components/views/UV_Terms';
import UV_404 from './components/views/UV_404';

// Agent views
import UV_AgentLogin from './components/views/UV_AgentLogin';
import UV_AgentRegister from './components/views/UV_AgentRegister';
import UV_AgentDashboard from './components/views/UV_AgentDashboard';
import UV_AgentProfile from './components/views/UV_AgentProfile';
import UV_AgentListings from './components/views/UV_AgentListings';
import UV_CreateListing from './components/views/UV_CreateListing';
import UV_EditListing from './components/views/UV_EditListing';
import UV_AgentInquiries from './components/views/UV_AgentInquiries';
import UV_AgentSettings from './components/views/UV_AgentSettings';

// Admin views
import UV_AdminDashboard from './components/views/UV_AdminDashboard';
import UV_AdminAgentApprovals from './components/views/UV_AdminAgentApprovals';
import UV_AdminFeaturedListings from './components/views/UV_AdminFeaturedListings';
import UV_AdminReportedListings from './components/views/UV_AdminReportedListings';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<UV_Landing />} />
        <Route path="/login" element={<UV_Login />} />
        <Route path="/register" element={<UV_Register />} />
        <Route path="/forgot-password" element={<UV_ForgotPassword />} />
        <Route path="/reset-password" element={<UV_ResetPassword />} />
        <Route path="/verify-email" element={<UV_EmailVerification />} />
        <Route path="/search" element={<UV_SearchResults />} />
        <Route path="/property/:id" element={<UV_PropertyDetail />} />
        <Route path="/contact" element={<UV_Contact />} />
        <Route path="/privacy" element={<UV_Privacy />} />
        <Route path="/terms" element={<UV_Terms />} />

        {/* User routes */}
        <Route path="/dashboard" element={<UV_Dashboard />} />
        <Route path="/account" element={<UV_UserAccount />} />
        <Route path="/saved" element={<UV_SavedProperties />} />
        <Route path="/inquiries" element={<UV_UserInquiries />} />

        {/* Agent routes */}
        <Route path="/agent/login" element={<UV_AgentLogin />} />
        <Route path="/agent/register" element={<UV_AgentRegister />} />
        <Route path="/agent/dashboard" element={<UV_AgentDashboard />} />
        <Route path="/agent/profile" element={<UV_AgentProfile />} />
        <Route path="/agent/listings" element={<UV_AgentListings />} />
        <Route path="/agent/listings/new" element={<UV_CreateListing />} />
        <Route path="/agent/listings/:id/edit" element={<UV_EditListing />} />
        <Route path="/agent/inquiries" element={<UV_AgentInquiries />} />
        <Route path="/agent/settings" element={<UV_AgentSettings />} />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={<UV_AdminDashboard />} />
        <Route path="/admin/agent-approvals" element={<UV_AdminAgentApprovals />} />
        <Route path="/admin/featured-listings" element={<UV_AdminFeaturedListings />} />
        <Route path="/admin/reported-listings" element={<UV_AdminReportedListings />} />

        {/* 404 */}
        <Route path="*" element={<UV_404 />} />
      </Routes>
    </Router>
  );
};

export default App;
