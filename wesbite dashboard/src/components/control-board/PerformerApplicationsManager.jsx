import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, Mail, Phone, MapPin, Instagram, Youtube } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { TikTokIcon } from '@/components/SocialIcons';

function PerformerApplicationsManager() {
  const { toast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data, error } = await supabase
          .from('performer_applications')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setApplications(data);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching applications',
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [toast]);

  const ApplicationCard = ({ application }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-black border border-primary/20 rounded-xl p-6"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xl font-bold text-white">{application.name}</p>
          <p className="text-sm text-primary">{application.is_influencer ? 'Influencer' : 'Performer'}</p>
        </div>
        <p className="text-xs text-white/50">{new Date(application.created_at).toLocaleDateString()}</p>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <Mail className="w-4 h-4 text-primary/70" />
          <a href={`mailto:${application.email}`} className="text-white/90 hover:text-primary transition-colors">{application.email}</a>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="w-4 h-4 text-primary/70" />
          <span className="text-white/90">{application.phone}</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-primary/70" />
          <span className="text-white/90">{application.location}</span>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-primary/10">
        <p className="text-white/90">{application.experience}</p>
      </div>
      
      <div className="mt-4 flex items-center gap-4">
        {application.instagram && (
          <a href={application.instagram} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></a>
        )}
        {application.tiktok && (
          <a href={application.tiktok} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-primary transition-colors"><TikTokIcon className="w-5 h-5" /></a>
        )}
        {application.youtube && (
          <a href={application.youtube} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-primary transition-colors"><Youtube className="w-5 h-5" /></a>
        )}
        {application.other_social && (
            <p className="text-xs text-white/50">Other: {application.other_social}</p>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Performer Applications</h2>
        <div className="flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-primary" />
            <span className="text-2xl font-bold text-white">{applications.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-white/70">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-white/70">No performer applications found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map(app => <ApplicationCard key={app.id} application={app} />)}
        </div>
      )}
    </div>
  );
}

export default PerformerApplicationsManager;