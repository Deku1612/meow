import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiPlus, FiX, FiSave, FiUploadCloud } from 'react-icons/fi';
import API, { productAPI, settingsAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import ImageCropperModal from '../../components/admin/ImageCropperModal';

const defaultForm = {
  name: '', description: '', shortDescription: '', price: '', discountPrice: '',
  category: 'handmade', stock: '', weight: 100,
  images: [{ url: '', alt: '' }],
  ingredients: [''], essentialOils: [''],
  skinTags: [], skinType: [], ageGroup: [], gender: 'unisex',
  benefits: [''], howToUse: '', shelfLife: '',
  isFeatured: false, isAvailable: true,
};

const Section = ({ title, children }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-5">
    <h3 className="font-display font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-100">{title}</h3>
    {children}
  </div>
);

const Field = ({ label, required, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
  </div>
);

const AdminProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [cropConfig, setCropConfig] = useState(null);
  const [config, setConfig] = useState({ categories: [], productCategories: ['herbal', 'luxury', 'medicated', 'organic', 'kids', 'handmade'], skinTags: [], skinTypes: [], ageGroups: [], genders: ['unisex', 'female', 'male'] });

  useEffect(() => {
    Promise.all([
      isEdit ? productAPI.getOne(id) : Promise.resolve(null),
      settingsAPI.get()
    ]).then(([productRes, settingsRes]) => {
      if (settingsRes.data?.settings) {
        const s = settingsRes.data.settings;
        setConfig({
          categories: s.categories || [],
          productCategories: s.productCategories || ['herbal', 'luxury', 'medicated', 'organic', 'kids', 'handmade'],
          skinTags: s.skinTags || [],
          skinTypes: s.skinTypes || [],
          ageGroups: s.ageGroups || [],
          genders: s.genders || ['unisex', 'female', 'male']
        });
      }
      if (productRes) {
        const p = productRes.data.product;
        setForm({
          name: p.name || '', description: p.description || '',
          shortDescription: p.shortDescription || '',
          price: p.price || '', discountPrice: p.discountPrice || '',
          category: p.category || 'handmade', stock: p.stock || '',
          weight: p.weight || 100,
          images: p.images?.length ? p.images : [{ url: '', alt: '' }],
          ingredients: p.ingredients?.length ? p.ingredients : [''],
          essentialOils: p.essentialOils?.length ? p.essentialOils : [''],
          skinTags: p.skinTags || [], skinType: p.skinType || [],
          ageGroup: p.ageGroup || [], gender: p.gender || 'unisex',
          benefits: p.benefits?.length ? p.benefits : [''],
          howToUse: p.howToUse || '', shelfLife: p.shelfLife || '',
          isFeatured: p.isFeatured || false, isAvailable: p.isAvailable !== false,
        });
      }
    })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setFetchLoading(false));
  }, [id, isEdit]);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const toggleArray = (key, val) => {
    setForm(p => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter(v => v !== val) : [...p[key], val],
    }));
  };

  const handleImageCrop = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;
    setCropConfig({
      imageFile: file,
      aspectRatio: 1, // 1:1 for products
      onCrop: async (croppedFile) => {
        setCropConfig(null);
        setLoading(true);
        const fd = new FormData(); fd.append('image', croppedFile);
        try {
          const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
          const imgs = [...form.images];
          imgs[index] = { ...imgs[index], url: resData.url };
          set('images', imgs);
          toast.success('Image uploaded');
        } catch(err) { toast.error('Upload failed'); }
        finally { setLoading(false); }
      },
      onCancel: () => setCropConfig(null)
    });
    e.target.value = null;
  };

  const updateListItem = (key, index, value) => {
    const arr = [...form[key]];
    arr[index] = value;
    set(key, arr);
  };

  const addListItem = (key) => set(key, [...form[key], '']);
  const removeListItem = (key, index) => set(key, form[key].filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice) || 0,
        stock: Number(form.stock),
        weight: Number(form.weight),
        images: form.images.filter(img => img.url),
        ingredients: form.ingredients.filter(Boolean),
        essentialOils: form.essentialOils.filter(Boolean),
        benefits: form.benefits.filter(Boolean),
      };

      if (isEdit) {
        await productAPI.update(id, payload);
        toast.success('Product updated!');
      } else {
        await productAPI.create(payload);
        toast.success('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return (
    <AdminLayout title={isEdit ? 'Edit Product' : 'Add Product'}>
      <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
    </AdminLayout>
  );

  return (
    <AdminLayout title={isEdit ? 'Edit Product' : 'Add New Product'}>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left column - main info */}
          <div className="lg:col-span-2 space-y-5">
            <Section title="Basic Information">
              <div className="space-y-4">
                <Field label="Product Name" required>
                  <input value={form.name} onChange={e => set('name', e.target.value)}
                    className="input-field" placeholder="e.g. Rose Glow Luxury Soap" required />
                </Field>
                <Field label="Short Description">
                  <input value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)}
                    className="input-field" placeholder="One-line tagline (max 200 chars)" maxLength={200} />
                </Field>
                <Field label="Full Description" required>
                  <textarea value={form.description} onChange={e => set('description', e.target.value)}
                    className="input-field resize-none" rows={4} placeholder="Detailed product description..." required />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Category" required>
                    <select value={form.category} onChange={e => set('category', e.target.value)} className="input-field capitalize">
                      {config.productCategories.map(c => <option key={c} value={c} className="capitalize">{c.replace('_', ' ')}</option>)}
                    </select>
                  </Field>
                  <Field label="Gender">
                    <select value={form.gender} onChange={e => set('gender', e.target.value)} className="input-field capitalize">
                      {config.genders.map(g => <option key={g} value={g} className="capitalize">{g.replace('_', ' ')}</option>)}
                    </select>
                  </Field>
                </div>
              </div>
            </Section>

            <Section title="Images">
              <div className="space-y-3">
                {form.images.map((img, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <div className="relative flex">
                        <input value={img.url} onChange={e => {
                          const imgs = [...form.images]; imgs[i] = { ...imgs[i], url: e.target.value }; set('images', imgs);
                        }} className="input-field text-sm py-2.5 rounded-r-none flex-1 min-w-0" placeholder="Image URL" />
                        <div className="relative w-11 flex-shrink-0 bg-gray-50 border border-l-0 border-gray-200 rounded-lg rounded-l-none flex items-center justify-center hover:bg-gray-100 transition-colors">
                          <input type="file" accept="image/*" onChange={(e) => handleImageCrop(e, i)} className="absolute inset-0 opacity-0 cursor-pointer" title="Upload from computer" />
                          <FiUploadCloud className="text-gray-500" size={16} />
                        </div>
                      </div>
                      <input value={img.alt} onChange={e => {
                        const imgs = [...form.images]; imgs[i] = { ...imgs[i], alt: e.target.value }; set('images', imgs);
                      }} className="input-field text-sm py-2.5" placeholder="Alt text" />
                    </div>
                    {form.images.length > 1 && (
                      <button type="button" onClick={() => removeListItem('images', i)}
                        className="w-9 h-9 flex items-center justify-center text-red-400 hover:bg-red-50 rounded-lg mt-0.5">
                        <FiX size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => set('images', [...form.images, { url: '', alt: '' }])}
                  className="flex items-center gap-1.5 text-sm text-rose-500 hover:text-rose-600">
                  <FiPlus size={14} /> Add Image
                </button>
              </div>
            </Section>

            <Section title="Ingredients & Essential Oils">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Ingredients</h4>
                  {form.ingredients.map((ing, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input value={ing} onChange={e => updateListItem('ingredients', i, e.target.value)}
                        className="input-field text-sm py-2" placeholder="e.g. Shea Butter" />
                      {form.ingredients.length > 1 && (
                        <button type="button" onClick={() => removeListItem('ingredients', i)}
                          className="text-red-400 hover:text-red-600 px-2"><FiX size={13} /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addListItem('ingredients')}
                    className="text-sm text-rose-500 flex items-center gap-1"><FiPlus size={13} /> Add</button>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Essential Oils</h4>
                  {form.essentialOils.map((oil, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input value={oil} onChange={e => updateListItem('essentialOils', i, e.target.value)}
                        className="input-field text-sm py-2" placeholder="e.g. Lavender Oil" />
                      {form.essentialOils.length > 1 && (
                        <button type="button" onClick={() => removeListItem('essentialOils', i)}
                          className="text-red-400 hover:text-red-600 px-2"><FiX size={13} /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addListItem('essentialOils')}
                    className="text-sm text-rose-500 flex items-center gap-1"><FiPlus size={13} /> Add</button>
                </div>
              </div>
            </Section>

            <Section title="Benefits & Usage">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Benefits</h4>
                  {form.benefits.map((b, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input value={b} onChange={e => updateListItem('benefits', i, e.target.value)}
                        className="input-field text-sm py-2" placeholder="e.g. Deep moisturizing" />
                      {form.benefits.length > 1 && (
                        <button type="button" onClick={() => removeListItem('benefits', i)}
                          className="text-red-400 px-2"><FiX size={13} /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addListItem('benefits')}
                    className="text-sm text-rose-500 flex items-center gap-1"><FiPlus size={13} /> Add Benefit</button>
                </div>
                <Field label="How to Use">
                  <textarea value={form.howToUse} onChange={e => set('howToUse', e.target.value)}
                    className="input-field resize-none" rows={2} placeholder="Usage instructions..." />
                </Field>
                <Field label="Shelf Life">
                  <input value={form.shelfLife} onChange={e => set('shelfLife', e.target.value)}
                    className="input-field" placeholder="e.g. 24 months from manufacture" />
                </Field>
              </div>
            </Section>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <Section title="Pricing & Stock">
              <div className="space-y-4">
                <Field label="Price (₹)" required>
                  <input type="number" value={form.price} onChange={e => set('price', e.target.value)}
                    className="input-field" placeholder="299" min="0" required />
                </Field>
                <Field label="Discount Price (₹)">
                  <input type="number" value={form.discountPrice} onChange={e => set('discountPrice', e.target.value)}
                    className="input-field" placeholder="0 = no discount" min="0" />
                </Field>
                <Field label="Stock Quantity" required>
                  <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)}
                    className="input-field" placeholder="50" min="0" required />
                </Field>
                <Field label="Weight (grams)">
                  <input type="number" value={form.weight} onChange={e => set('weight', e.target.value)}
                    className="input-field" placeholder="100" />
                </Field>
              </div>
            </Section>

            <Section title="Skin Tags">
              <div className="flex flex-wrap gap-2">
                {config.skinTags.map(tag => (
                  <button key={tag} type="button" onClick={() => toggleArray('skinTags', tag)}
                    className={`badge text-xs capitalize cursor-pointer transition-all ${
                      form.skinTags.includes(tag) ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-rose-50'
                    }`}>
                    {tag.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Skin Type">
              <div className="flex flex-wrap gap-2">
                {config.skinTypes.map(type => (
                  <button key={type} type="button" onClick={() => toggleArray('skinType', type)}
                    className={`badge text-xs capitalize cursor-pointer transition-all ${
                      form.skinType.includes(type) ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-purple-50'
                    }`}>
                    {type}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Age Group">
              <div className="flex flex-wrap gap-2">
                {config.ageGroups.map(age => (
                  <button key={age} type="button" onClick={() => toggleArray('ageGroup', age)}
                    className={`badge text-xs capitalize cursor-pointer transition-all ${
                      form.ageGroup.includes(age) ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-blue-50'
                    }`}>
                    {age}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Visibility">
              <div className="space-y-3">
                {[
                  { key: 'isFeatured', label: 'Featured Product', desc: 'Show on homepage' },
                  { key: 'isAvailable', label: 'Available for Sale', desc: 'Visible to customers' },
                ].map(({ key, label, desc }) => (
                  <label key={key} className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-sm font-medium text-gray-700">{label}</div>
                      <div className="text-xs text-gray-400">{desc}</div>
                    </div>
                    <div onClick={() => set(key, !form[key])}
                      className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${form[key] ? 'bg-rose-500' : 'bg-gray-300'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${form[key] ? 'left-6' : 'left-1'}`} />
                    </div>
                  </label>
                ))}
              </div>
            </Section>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 mt-2">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <FiSave size={15} /> {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-outline">
            Cancel
          </button>
        </div>
      </form>
      
      {cropConfig && <ImageCropperModal {...cropConfig} />}
    </AdminLayout>
  );
};

export default AdminProductForm;
