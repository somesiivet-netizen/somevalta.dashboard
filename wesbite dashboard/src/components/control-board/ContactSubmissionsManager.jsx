import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MessageSquare, Inbox } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

function ContactSubmissionsManager() {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const { data, error } = await supabase
          .from('contact_form_submissions')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setSubmissions(data);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching submissions',
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [toast]);

  const SubmissionCard = ({ submission }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-black border border-primary/20 rounded-xl p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-start">
          <p className="text-xl font-bold text-white">{submission.name}</p>
          <p className="text-xs text-white/50">{new Date(submission.created_at).toLocaleDateString()}</p>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-primary/70" />
            <a href={`mailto:${submission.email}`} className="text-white/90 hover:text-primary transition-colors">{submission.email}</a>
          </div>
          {submission.phone && (
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-primary/70" />
              <span className="text-white/90">{submission.phone}</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-primary/10">
        <div className="flex items-start gap-3">
          <MessageSquare className="w-4 h-4 text-primary/70 mt-1 flex-shrink-0" />
          <p className="text-white/90">{submission.message}</p>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Contact Form Submissions</h2>
        <div className="flex items-center gap-2">
            <Inbox className="w-6 h-6 text-primary" />
            <span className="text-2xl font-bold text-white">{submissions.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-white/70">Loading submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-white/70">No contact form submissions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {submissions.map(sub => <SubmissionCard key={sub.id} submission={sub} />)}
        </div>
      )}
    </div>
  );
}

export default ContactSubmissionsManager;