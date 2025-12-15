import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import ControlBoard from '@/pages/ControlBoard';
import PageTracker from '@/components/PageTracker';
import { AuthProvider } from '@/contexts/SupabaseAuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <PageTracker />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/control-board" element={<ControlBoard />} />
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;