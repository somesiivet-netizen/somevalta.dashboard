import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { v4 as uuidv4 } from 'uuid';

function ReferenceManager() {
  const { toast } = useToast();
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    customer_name: '', description: '', social_media_link: '', author: '', category: '', image_url: '', logo_url: ''
  });

  const resetForm = () => {
    setFormData({ customer_name: '', description: '', social_media_link: '', author: '', category: '', image_url: '', logo_url: '' });
    setEditingId(null);
    setIsAdding(false);
  };

  useEffect(() => {
    fetchReferences();
  }, []);

  const fetchReferences = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('references').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setReferences(data || []);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to fetch references: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddNew = () => {
    setIsAdding(true);
    setEditingId(null);
    resetForm();
    setIsAdding(true);
  };

  const handleEdit = (ref) => {
    setEditingId(ref.id);
    setIsAdding(false);
    setFormData({
      customer_name: ref.customer_name || '', description: ref.description || '',
      social_media_link: ref.social_media_link || '', author: ref.author || '', category: ref.category || '',
      image_url: ref.image_url || '', logo_url: ref.logo_url || ''
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setDeleteConfirmId(null);
    resetForm();
  };

  const handleSave = async () => {
    if (!formData.customer_name) {
      toast({ variant: "destructive", title: "Validation Error", description: "Title is required." });
      return;
    }
    setLoading(true);

    try {
      const { id, created_at, ...postData } = formData;
      
      let error;
      if (isAdding) {
        ({ error } = await supabase.from('references').insert([postData]).select());
      } else if (editingId) {
        ({ error } = await supabase.from('references').update(postData).eq('id', editingId).select());
      }

      if (error) throw error;
      toast({ title: "Success", description: `Reference ${isAdding ? 'created' : 'updated'} successfully!` });
      handleCancel();
      fetchReferences();
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save reference: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => setDeleteConfirmId(id);

  const confirmDelete = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.from('references').delete().eq('id', deleteConfirmId);
      if (error) throw error;
      toast({ title: "Success", description: "Reference deleted." });
      setDeleteConfirmId(null);
      fetchReferences();
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete reference: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Manage References</h2>
        <Button onClick={handleAddNew} disabled={isAdding || !!editingId}>
          <Plus className="w-5 h-5 mr-2" /> Add New Reference
        </Button>
      </div>

      {(isAdding || editingId) && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-black border border-primary/30 rounded-2xl p-6 shadow-xl shadow-primary/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">{isAdding ? 'Create New Reference' : 'Edit Reference'}</h2>
            <Button variant="ghost" size="icon" onClick={handleCancel}><X className="w-5 h-5 text-white" /></Button>
          </div>
          <div className="grid gap-6">
            <Input name="customer_name" value={formData.customer_name} onChange={handleInputChange} placeholder="Title *" />
            <Textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Description" rows={4} />
            <Input name="social_media_link" value={formData.social_media_link} onChange={handleInputChange} placeholder="URL" />
            <div className="grid md:grid-cols-2 gap-4">
              <Input name="author" value={formData.author} onChange={handleInputChange} placeholder="Author" />
              <Input name="category" value={formData.category} onChange={handleInputChange} placeholder="Category" />
            </div>
            <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-4">
                 <div className="aspect-video bg-black border border-primary/20 rounded-lg flex items-center justify-center overflow-hidden relative group">
                  {formData.image_url ? 
                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" onError={(e) => {e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'}}/> : null
                  }
                  <div className="absolute inset-0 flex items-center justify-center text-white/50 p-4 bg-black" style={{ display: formData.image_url ? 'none' : 'flex' }}>
                     <div className="text-center">
                        <ImageIcon className="mx-auto w-10 h-10 mb-2" />
                        <p>Image Preview</p>
                     </div>
                  </div>
                </div>
                <label className="block text-white/90 font-medium">Reference Image URL</label>
                <Input name="image_url" value={formData.image_url} onChange={handleInputChange} placeholder="https://example.com/image.jpg" className="text-white" />
              </div>
              <div className="space-y-4">
                <div className="aspect-video bg-black border border-primary/20 rounded-lg flex items-center justify-center overflow-hidden relative group">
                    {formData.logo_url ? 
                      <img src={formData.logo_url} alt="Logo Preview" className="w-full h-full object-contain p-4" onError={(e) => {e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'}}/> : null
                    }
                    <div className="absolute inset-0 flex items-center justify-center text-white/50 p-4 bg-black" style={{ display: formData.logo_url ? 'none' : 'flex' }}>
                     <div className="text-center">
                        <ImageIcon className="mx-auto w-10 h-10 mb-2" />
                        <p>Logo Preview</p>
                     </div>
                  </div>
                </div>
                <label className="block text-white/90 font-medium">Company Logo URL</label>
                <Input name="logo_url" value={formData.logo_url} onChange={handleInputChange} placeholder="https://example.com/logo.png" className="text-white" />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} disabled={loading} className="flex-1">
                 {loading ? 'Saving...' : <><Save className="w-5 h-5 mr-2" />Save Reference</>}
              </Button>
              <Button onClick={handleCancel} variant="outline">Cancel</Button>
            </div>
          </div>
        </motion.div>
      )}

      {deleteConfirmId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-black border border-primary/50 rounded-2xl p-6 max-w-sm">
            <h3 className="text-xl font-bold text-white mb-4">Delete Reference?</h3>
            <p className="text-white/70 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button onClick={confirmDelete} disabled={loading} variant="destructive" className="flex-1">Delete</Button>
              <Button onClick={() => setDeleteConfirmId(null)} variant="outline" className="flex-1">Cancel</Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <div className="grid gap-6">
        <h2 className="text-2xl font-bold text-white">All References ({references.length})</h2>
        {loading && !references.length ? (<div className="text-center text-white/70 py-12">Loading...</div>) : 
         references.length === 0 ? (<div className="border border-dashed border-primary/30 rounded-2xl p-12 text-center"><p className="text-white/70 text-lg">No references found.</p></div>) : 
         (<div className="grid gap-4">
          {references.map((ref) => (
            <motion.div key={ref.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-black border border-primary/20 rounded-xl p-6 hover:border-primary/50 transition-colors">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">{ref.customer_name}</h3>
                  <p className="text-white/70 mb-3 line-clamp-3">{ref.description}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                    {ref.author && <span>👤 {ref.author}</span>}
                    {ref.category && <span className="px-2 py-1 bg-primary/10 border border-primary/20 text-primary rounded-md">{ref.category}</span>}
                    {ref.social_media_link && (
                      <a href={ref.social_media_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                        <LinkIcon className="w-4 h-4" /> Link
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                    {ref.image_url && (
                        <img src={ref.image_url} alt={ref.customer_name} className="w-24 h-24 object-cover rounded-md border border-primary/20" />
                    )}
                    {ref.logo_url && (
                        <img src={ref.logo_url} alt={`${ref.customer_name} logo`} className="w-16 h-16 object-contain rounded-full bg-white/10 p-1 border border-primary/20" />
                    )}
                    <div className="flex flex-col gap-2">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(ref)} disabled={isAdding || (editingId && editingId !== ref.id)}><Edit2 className="w-5 h-5 text-white/70 hover:text-white" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDeleteClick(ref.id)} disabled={loading}><Trash2 className="w-5 h-5 text-white/70 hover:text-primary" /></Button>
                    </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>)}
      </div>
    </div>
  );
}

export default ReferenceManager;