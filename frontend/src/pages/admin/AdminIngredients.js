import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiEdit2, FiX, FiSave, FiLink } from 'react-icons/fi';
import API, { ingredientAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import ImageCropperModal from '../../components/admin/ImageCropperModal';

const TYPE_COLORS = {
  additive: 'bg-green-50 text-green-700',
  essential_oil: 'bg-purple-50 text-purple-700',
  exfoliant: 'bg-amber-50 text-amber-700',
  clay: 'bg-blue-50 text-blue-700',
  butter: 'bg-rose-50 text-rose-700',
  fragrance: 'bg-pink-50 text-pink-700',
  colorant: 'bg-indigo-50 text-indigo-700',
};

const BASES = ['shea_butter', 'coconut_oil', 'goat_milk', 'aloe_vera', 'charcoal', 'turmeric', 'oatmeal', 'olive_oil'];
const TYPES = ['additive', 'essential_oil', 'exfoliant', 'clay', 'butter', 'fragrance', 'colorant'];
const SKIN_TYPES = ['dry', 'oily', 'combination', 'sensitive', 'normal', 'all'];

const emptyForm = {
  name: '', type: 'additive', description: '',
  benefits: '', skinSuitable: [], compatibleBases: [],
  priceAdd: 0, color: '#F5DEB3', image: '', isActive: true,
};

const AdminIngredients = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [incompatModal, setIncompatModal] = useState(null); // ingredient being edited for incompats
  const [selectedIncompat, setSelectedIncompat] = useState([]);
  const [cropConfig, setCropConfig] = useState(null);

  const handleImageCrop = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCropConfig({
      imageFile: file,
      aspectRatio: 1,
      onCrop: async (croppedFile) => {
        setCropConfig(null);
        const fd = new FormData(); fd.append('image', croppedFile);
        try {
          const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
          setForm(p => ({ ...p, image: resData.url }));
          toast.success('Image uploaded');
        } catch(err) { toast.error('Upload failed'); }
      },
      onCancel: () => setCropConfig(null)
    });
    e.target.value = null;
  };

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await ingredientAPI.getAll();
      setIngredients(res.data.ingredients);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (ing) => {
    setForm({
      name: ing.name, type: ing.type, description: ing.description || '',
      benefits: ing.benefits?.join(', ') || '',
      skinSuitable: ing.skinSuitable || [],
      compatibleBases: ing.compatibleBases || [],
      priceAdd: ing.priceAdd || 0,
      color: ing.color || '#F5DEB3',
      image: ing.image || '',
      isActive: ing.isActive !== false,
    });
    setEditingId(ing._id);
    setModalOpen(true);
  };

  const toggleArrField = (key, val) => {
    setForm(p => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter(v => v !== val) : [...p[key], val],
    }));
  };

  const handleSave = async () => {
    if (!form.name || !form.type) { toast.error('Name and type are required'); return; }
    const payload = {
      ...form,
      benefits: form.benefits.split(',').map(b => b.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await ingredientAPI.update(editingId, payload);
        toast.success('Ingredient updated');
      } else {
        await ingredientAPI.create(payload);
        toast.success('Ingredient created');
      }
      setModalOpen(false);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await ingredientAPI.delete(id);
      toast.success('Deleted');
      fetch();
    } catch { toast.error('Delete failed'); }
  };

  const openIncompatModal = (ing) => {
    setIncompatModal(ing);
    setSelectedIncompat(ing.incompatibleElements || []);
  };

  const saveIncompat = async () => {
    try {
      await ingredientAPI.setIncompatible(incompatModal._id, { incompatibleElements: selectedIncompat });
      toast.success('Compatibility rules saved');
      setIncompatModal(null);
      fetch();
    } catch { toast.error('Save failed'); }
  };

  return (
    <AdminLayout title="Ingredients & Compatibility">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-400">{ingredients.length} ingredients registered</p>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2.5">
          <FiPlus size={14} /> Add Ingredient
        </button>
      </div>

      {/* Grid of ingredient cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ingredients.map((ing, i) => (
            <motion.div key={ing._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full shadow-inner flex-shrink-0" style={{ background: ing.color || '#eee' }} />
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{ing.name}</h3>
                    <span className={`badge text-xs capitalize mt-0.5 ${TYPE_COLORS[ing.type] || 'bg-gray-50 text-gray-600'}`}>
                      {ing.type?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => openIncompatModal(ing)}
                    className="w-7 h-7 rounded-lg bg-amber-50 text-amber-500 hover:bg-amber-100 flex items-center justify-center" title="Compatibility rules">
                    <FiLink size={12} />
                  </button>
                  <button onClick={() => openEdit(ing)}
                    className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center">
                    <FiEdit2 size={12} />
                  </button>
                  <button onClick={() => handleDelete(ing._id, ing.name)}
                    className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center">
                    <FiTrash2 size={12} />
                  </button>
                </div>
              </div>

              {ing.description && <p className="text-xs text-gray-400 mb-2 line-clamp-2">{ing.description}</p>}
              {ing.priceAdd > 0 && <p className="text-xs font-semibold text-rose-500">+₹{ing.priceAdd}</p>}

              {ing.incompatibleElements?.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-red-500 font-medium">Incompatible links:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">
                      {ing.incompatibleElements.length} conflicting items
                    </span>
                  </div>
                </div>
              )}

              <div className={`mt-3 flex items-center gap-1.5 text-xs ${ing.isActive ? 'text-green-500' : 'text-gray-400'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${ing.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                {ing.isActive ? 'Active' : 'Inactive'}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl z-10 overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-gray-900">{editingId ? 'Edit' : 'Add'} Ingredient</h3>
                <button onClick={() => setModalOpen(false)}><FiX size={18} className="text-gray-400" /></button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
                    <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      className="input-field text-sm py-2.5" placeholder="Ingredient name" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Type *</label>
                    <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input-field text-sm py-2.5">
                      {TYPES.map(t => <option key={t} value={t} className="capitalize">{t.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
                  <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    className="input-field text-sm py-2.5" placeholder="Short description" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Benefits (comma-separated)</label>
                  <input value={form.benefits} onChange={e => setForm(p => ({ ...p, benefits: e.target.value }))}
                    className="input-field text-sm py-2.5" placeholder="e.g. Moisturizing, Anti-inflammatory" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Image</label>
                  <div className="flex items-center gap-3">
                    <input type="file" accept="image/*" className="text-xs" onChange={handleImageCrop}/>
                    {form.image && <img src={form.image} alt="preview" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200" />}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Price Add (₹)</label>
                    <input type="number" value={form.priceAdd} onChange={e => setForm(p => ({ ...p, priceAdd: Number(e.target.value) }))}
                      className="input-field text-sm py-2.5" min="0" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Color</label>
                    <div className="flex gap-2">
                      <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
                        className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-1" />
                      <input value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
                        className="input-field text-sm py-2.5 flex-1" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-2 block">Compatible Bases</label>
                  <div className="flex flex-wrap gap-2">
                    {BASES.map(base => (
                      <button key={base} type="button" onClick={() => toggleArrField('compatibleBases', base)}
                        className={`badge text-xs capitalize cursor-pointer ${form.compatibleBases.includes(base) ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {base.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Leave empty = compatible with ALL bases</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-2 block">Suitable Skin Types</label>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_TYPES.map(type => (
                      <button key={type} type="button" onClick={() => toggleArrField('skinSuitable', type)}
                        className={`badge text-xs capitalize cursor-pointer ${form.skinSuitable.includes(type) ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <div onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
                    className={`w-10 h-5.5 rounded-full relative transition-colors cursor-pointer ${form.isActive ? 'bg-rose-500' : 'bg-gray-300'}`}
                    style={{ height: '22px' }}>
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-[3px] transition-all ${form.isActive ? 'left-5' : 'left-1'}`} />
                  </div>
                  <span className="text-sm text-gray-700">Active</span>
                </label>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSave} className="btn-primary flex items-center gap-2 text-sm">
                  <FiSave size={13} /> Save Ingredient
                </button>
                <button onClick={() => setModalOpen(false)} className="btn-outline text-sm">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Incompatibility Modal */}
      <AnimatePresence>
        {incompatModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIncompatModal(null)} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-xl z-10">
              <h3 className="font-display font-bold text-gray-900 mb-2">Incompatibility Rules</h3>
              <p className="text-sm text-gray-400 mb-5">
                Select ingredients that are <span className="text-red-500 font-medium">NOT compatible</span> with <strong>{incompatModal.name}</strong>
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {ingredients.filter(i => i._id !== incompatModal._id).map(ing => (
                  <label key={ing._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" checked={selectedIncompat.includes(ing._id)}
                      onChange={() => setSelectedIncompat(prev =>
                        prev.includes(ing._id) ? prev.filter(id => id !== ing._id) : [...prev, ing._id]
                      )} className="accent-red-500" />
                    <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ background: ing.color || '#eee' }} />
                    <span className="text-sm text-gray-700">{ing.name}</span>
                    <span className={`badge text-xs ml-auto ${TYPE_COLORS[ing.type] || 'bg-gray-100 text-gray-500'}`}>{ing.type?.replace('_', ' ')}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={saveIncompat} className="btn-primary text-sm flex items-center gap-2">
                  <FiSave size={13} /> Save Rules
                </button>
                <button onClick={() => setIncompatModal(null)} className="btn-outline text-sm">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {cropConfig && <ImageCropperModal {...cropConfig} />}
    </AdminLayout>
  );
};

export default AdminIngredients;
