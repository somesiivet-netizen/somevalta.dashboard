import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { v4 as uuidv4 } from 'uuid';

function BlogManager() {
  const { toast } = useToast();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '', content: '', excerpt: '', author: '', category: '', image_url: '', read_time: ''
  });

  const resetForm = () => {
    setFormData({ title: '', content: '', excerpt: '', author: '', category: '', image_url: '', read_time: '' });
    setEditingId(null);
    setIsAdding(false);
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setBlogs(data || []);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to fetch blogs: " + error.message });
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

  const handleEdit = (blog) => {
    setEditingId(blog.id);
    setIsAdding(false);
    setFormData({
      title: blog.title || '', content: blog.content || '', excerpt: blog.excerpt || '',
      author: blog.author || '', category: blog.category || '', image_url: blog.image_url || '',
      read_time: blog.read_time ? blog.read_time.replace(' min read', '') : ''
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setDeleteConfirmId(null);
    resetForm();
  };

  const handleSave = async () => {
    if (!formData.title || !formData.content) {
      toast({ variant: "destructive", title: "Validation Error", description: "Title and content are required." });
      return;
    }
    setLoading(true);
    
    try {
      const postData = { ...formData, read_time: formData.read_time ? `${formData.read_time} min read` : null };
      
      let error;
      if (isAdding) {
        ({ error } = await supabase.from('blog_posts').insert([{ ...postData, id: uuidv4(), created_at: new Date().toISOString(), published_at: new Date().toISOString() }]).select());
      } else if (editingId) {
        const {id, created_at, ...updateData} = postData;
        ({ error } = await supabase.from('blog_posts').update(updateData).eq('id', editingId).select());
      }
      if (error) throw error;
      toast({ title: "Success", description: `Blog post ${isAdding ? 'created' : 'updated'} successfully!` });
      handleCancel();
      fetchBlogs();
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save post: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => setDeleteConfirmId(id);
  
  const confirmDelete = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.from('blog_posts').delete().eq('id', deleteConfirmId);
      if (error) throw error;
      toast({ title: "Success", description: "Blog post deleted." });
      setDeleteConfirmId(null);
      fetchBlogs();
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete post: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Manage Blogs</h2>
        <Button onClick={handleAddNew} disabled={isAdding || !!editingId}>
          <Plus className="w-5 h-5 mr-2" /> Add New Post
        </Button>
      </div>

      {(isAdding || editingId) && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-black border border-primary/30 rounded-2xl p-6 shadow-xl shadow-primary/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">{isAdding ? 'Create New Post' : 'Edit Post'}</h2>
            <Button variant="ghost" size="icon" onClick={handleCancel}><X className="w-5 h-5 text-white" /></Button>
          </div>
          <div className="grid gap-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <Input name="title" value={formData.title} onChange={handleInputChange} placeholder="Blog Title *" />
                <Textarea name="content" value={formData.content} onChange={handleInputChange} placeholder="Content *" rows={11} />
              </div>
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
                <div>
                  <label className="block text-white/90 mb-2 font-medium">Post Image URL</label>
                  <Input name="image_url" value={formData.image_url} onChange={handleInputChange} placeholder="https://example.com/image.jpg" className="text-white" />
                  <p className="text-xs text-white/50 mt-1">Paste the full URL of your image here.</p>
                </div>
              </div>
            </div>
            
            <Textarea name="Pikku otsikko" value={formData.excerpt} onChange={handleInputChange} placeholder="Excerpt" rows={3} />
            <div className="grid md:grid-cols-3 gap-4">
              <Input name="author" value={formData.author} onChange={handleInputChange} placeholder="Author" />
              <Input name="category" value={formData.category} onChange={handleInputChange} placeholder="Category" />
              <Input name="read_time" type="number" value={formData.read_time} onChange={handleInputChange} placeholder="Read Time (minutes)" />
            </div>
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} disabled={loading} className="flex-1">
                {loading ? 'Saving...' : <><Save className="w-5 h-5 mr-2" />Save Post</>}
              </Button>
              <Button onClick={handleCancel} variant="outline">Cancel</Button>
            </div>
          </div>
        </motion.div>
      )}

      {deleteConfirmId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-black border border-primary/50 rounded-2xl p-6 max-w-sm">
            <h3 className="text-xl font-bold text-white mb-4">Delete Post?</h3>
            <p className="text-white/70 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button onClick={confirmDelete} disabled={loading} variant="destructive" className="flex-1">Delete</Button>
              <Button onClick={() => setDeleteConfirmId(null)} variant="outline" className="flex-1">Cancel</Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <div className="grid gap-6">
        <h2 className="text-2xl font-bold text-white">All Posts ({blogs.length})</h2>
        {loading && !blogs.length ? (<div className="text-center text-white/70 py-12">Loading...</div>) : 
         blogs.length === 0 ? (<div className="border border-dashed border-primary/30 rounded-2xl p-12 text-center"><p className="text-white/70 text-lg">No posts found.</p></div>) : 
         (<div className="grid gap-4">
          {blogs.map((blog) => (
            <motion.div key={blog.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-black border border-primary/20 rounded-xl p-6 hover:border-primary/50 transition-colors">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">{blog.title}</h3>
                  <p className="text-white/70 mb-3 line-clamp-2">{blog.excerpt}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                    {blog.author && <span>👤 {blog.author}</span>}
                    {blog.category && <span className="px-2 py-1 bg-primary/10 border border-primary/20 text-primary rounded-md">{blog.category}</span>}
                    {blog.read_time && <span>⏱️ {blog.read_time}</span>}
                    {blog.published_at && <span>📅 {new Date(blog.published_at).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {blog.image_url && (
                    <img src={blog.image_url} alt={blog.title} className="w-24 h-24 object-cover rounded-md border border-primary/20" />
                  )}
                  <div className="flex flex-col gap-2">
                    <Button size="icon" variant="ghost" onClick={() => handleEdit(blog)} disabled={isAdding || (editingId && editingId !== blog.id)}><Edit2 className="w-5 h-5 text-white/70 hover:text-white" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDeleteClick(blog.id)} disabled={loading}><Trash2 className="w-5 h-5 text-white/70 hover:text-primary" /></Button>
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

export default BlogManager;