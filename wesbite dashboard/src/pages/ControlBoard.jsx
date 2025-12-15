import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Lock, BookOpen, Briefcase, BarChart3, UserCheck, Inbox } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import BlogManager from '@/components/control-board/BlogManager';
import ReferenceManager from '@/components/control-board/ReferenceManager';
import AnalyticsManager from '@/components/control-board/AnalyticsManager';
import PerformerApplicationsManager from '@/components/control-board/PerformerApplicationsManager';
import ContactSubmissionsManager from '@/components/control-board/ContactSubmissionsManager';

const ADMIN_PASSWORD = 'UnitedDiddy2025';

function ControlBoard() {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeSection, setActiveSection] = useState(null);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setActiveSection('analytics'); // Default to analytics
      toast({
        title: "Access Granted",
        description: "Welcome to the Control Board!",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Incorrect password. Please try again.",
      });
    }
  };

  const NavButton = ({ section, icon, label, currentSection, setSection }) => (
    <Button
      variant={currentSection === section ? 'default' : 'ghost'}
      onClick={() => setSection(section)}
      className="flex-1 justify-center"
    >
      {React.createElement(icon, { className: "w-4 h-4 mr-2"})}
      {label}
    </Button>
  );

  const renderContent = () => {
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-black">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-black border border-primary/30 rounded-2xl p-8 w-full max-w-md shadow-2xl shadow-primary/10"
          >
            <div className="flex items-center justify-center mb-6">
              <div className="bg-primary p-4 rounded-full">
                <Lock className="w-8 h-8 text-black" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white text-center mb-2">Control Board</h1>
            <p className="text-white/70 text-center mb-6">Enter password to access admin panel</p>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black border-primary/50 text-white placeholder:text-white/50 focus:border-primary focus:ring-primary"
              />
              <Button type="submit" className="w-full">
                Unlock
              </Button>
            </form>
          </motion.div>
        </div>
      );
    }

    return (
      <div className="min-h-screen p-4 sm:p-8 bg-black">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <h1 className="text-4xl font-bold text-white">Control Board</h1>
            <div className="w-full sm:w-auto p-1 bg-black border border-primary/20 rounded-lg grid grid-cols-2 sm:flex sm:items-center gap-1">
              <NavButton section="analytics" icon={BarChart3} label="Analytics" currentSection={activeSection} setSection={setActiveSection} />
              <NavButton section="applications" icon={UserCheck} label="Applications" currentSection={activeSection} setSection={setActiveSection} />
              <NavButton section="submissions" icon={Inbox} label="Contacts" currentSection={activeSection} setSection={setActiveSection} />
              <NavButton section="blogs" icon={BookOpen} label="Blogs" currentSection={activeSection} setSection={setActiveSection} />
              <NavButton section="references" icon={Briefcase} label="References" currentSection={activeSection} setSection={setActiveSection} />
            </div>
          </div>
          
          {activeSection === 'analytics' && <AnalyticsManager />}
          {activeSection === 'applications' && <PerformerApplicationsManager />}
          {activeSection === 'submissions' && <ContactSubmissionsManager />}
          {activeSection === 'blogs' && <BlogManager />}
          {activeSection === 'references' && <ReferenceManager />}
        </motion.div>
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Control Board - Admin Panel</title>
        <meta name="description" content="Admin dashboard for managing website content." />
      </Helmet>
      {renderContent()}
    </>
  );
}

export default ControlBoard;