import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiEyeOff, FiEye,
  FiLink, FiChevronUp, FiChevronDown,
} from 'react-icons/fi';
import AdminLayout from '../../components/admin/AdminLayout';
import API, { soapBaseAPI, soapShapeAPI, soapColorAPI, builderIngredientAPI } from '../../services/api';
import toast from 'react-hot-toast';

// ── Tab definitions ───────────────────────────────────────────────────────────
const TABS = [
  { key: 'bases',       label: 'Soap Bases',      emoji: '🧴', color: 'rose' },
  { key: 'shapes',      label: 'Shapes',           emoji: '🔷', color: 'purple' },
  { key: 'colors',      label: 'Colors',           emoji: '🎨', color: 'amber' },
  { key: 'ingredients', label: 'Ingredients',      emoji: '🌿', color: 'green' },
  { key: 'oils',        label: 'Essential Oils',   emoji: '💧', color: 'blue' },
];

const SKIN_TYPES = ['dry','oily','combination','sensitive','normal','all'];
const ING_TYPES_ADDITIVE = ['additive','exfoliant','clay','butter'];
const ING_TYPES_OIL      = ['essential_oil','fragrance'];

// ── Empty form shapes ─────────────────────────────────────────────────────────
const emptyBase = { name:'', key:'', description:'', price:0, color:'#F5DEB3', skinSuitable:[], isActive:true, sortOrder:0 };
const emptyShape = { name:'', key:'', icon:'🧼', description:'', priceAdd:0, isActive:true, sortOrder:0 };
const emptyColor = { name:'', key:'', hex:'#FFB6C1', description:'', priceAdd:0, isActive:true, sortOrder:0 };
const emptyIngredient = (defaultType) => ({
  name:'', type: defaultType, description:'', benefits:'',
  skinSuitable:[], compatibleBases:[], priceAdd:0, color:'#E0E0E0', isActive:true, sortOrder:0,
});

// ── Reusable modal wrapper ────────────────────────────────────────────────────
const Modal = ({ title, subtitle, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
    <motion.div initial={{ scale:0.92, opacity:0 }} animate={{ scale:1, opacity:1 }}
      exit={{ scale:0.92, opacity:0 }}
      className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl z-10 flex flex-col max-h-[90vh] overflow-hidden">
      <div className="flex-none p-5 border-b border-gray-100 bg-white z-10">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-gray-900 text-lg">{title}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <FiX size={18} className="text-gray-500" />
          </button>
        </div>
        {subtitle && <div className="mt-2 text-sm text-gray-500 leading-relaxed">{subtitle}</div>}
      </div>
      <div className="p-5 overflow-y-auto flex-1 min-h-0">{children}</div>
    </motion.div>
  </div>
);

// ── Toggle chip ───────────────────────────────────────────────────────────────
const ChipToggle = ({ label, active, onClick }) => (
  <button type="button" onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
      active ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-gray-600 border-gray-200 hover:border-rose-300'
    }`}>
    {label}
  </button>
);

// ── Single item row ───────────────────────────────────────────────────────────
const ItemRow = ({ item, onEdit, onDelete, onToggle, onMoveUp, onMoveDown, isFirst, isLast, colorSwatch, iconField }) => (
  <motion.div layout initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
    className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border border-gray-100 hover:border-rose-100 transition-colors">
    {/* Sort handle */}
    <div className="flex flex-col gap-0.5">
      <button onClick={onMoveUp} disabled={isFirst} className="text-gray-300 hover:text-gray-600 disabled:opacity-20"><FiChevronUp size={13}/></button>
      <button onClick={onMoveDown} disabled={isLast} className="text-gray-300 hover:text-gray-600 disabled:opacity-20"><FiChevronDown size={13}/></button>
    </div>

    {/* Color swatch or icon */}
    {colorSwatch && (
      <div className="w-8 h-8 rounded-full border border-gray-200 flex-shrink-0"
        style={{ background: item[colorSwatch] || '#eee' }} />
    )}
    {iconField && (
      <div className="w-8 h-8 flex items-center justify-center text-xl flex-shrink-0">{item[iconField]}</div>
    )}

    {/* Info */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-gray-900 text-sm">{item.name}</span>
        {item.key && <span className="text-xs text-gray-400 font-mono bg-gray-50 px-1.5 py-0.5 rounded">{item.key}</span>}
      </div>
      <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-3">
        {item.price !== undefined && <span>₹{item.price} base</span>}
        {item.priceAdd !== undefined && item.priceAdd > 0 && <span>+₹{item.priceAdd}</span>}
        {item.type && <span className="capitalize">{item.type.replace('_',' ')}</span>}
        {item.description && <span className="truncate max-w-[200px]">{item.description}</span>}
      </div>
    </div>

    {/* Status badge */}
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
      item.isActive ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'
    }`}>
      {item.isActive ? 'Active' : 'Hidden'}
    </span>

    {/* Actions */}
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <button onClick={() => onToggle(item)} title={item.isActive ? 'Hide' : 'Show'}
        className="w-7 h-7 rounded-lg bg-gray-50 text-gray-500 hover:bg-gray-100 flex items-center justify-center transition-colors">
        {item.isActive ? <FiEyeOff size={13}/> : <FiEye size={13}/>}
      </button>
      <button onClick={() => onEdit(item)}
        className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-colors">
        <FiEdit2 size={13}/>
      </button>
      <button onClick={() => onDelete(item._id, item.name)}
        className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center transition-colors">
        <FiTrash2 size={13}/>
      </button>
    </div>
  </motion.div>
);

// ── Base Form ────────────────────────────────────────────────────────────────
const BaseForm = ({ data, onChange }) => (
  <div className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
        <input value={data.name} onChange={e => onChange('name', e.target.value)} className="input-field text-sm py-2.5" placeholder="Shea Butter Base" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Key * <span className="text-gray-400">(unique slug)</span></label>
        <input value={data.key} onChange={e => onChange('key', e.target.value.toLowerCase().replace(/\s+/g,'_'))} className="input-field text-sm py-2.5 font-mono" placeholder="shea_butter" />
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
      <input value={data.description} onChange={e => onChange('description', e.target.value)} className="input-field text-sm py-2.5" placeholder="Rich and moisturizing..." />
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Image</label>
      <div className="flex items-center gap-3">
        <input type="file" accept="image/*" className="text-xs" onChange={async e => {
          if (!e.target.files[0]) return;
          const fd = new FormData(); fd.append('image', e.target.files[0]);
          try {
            const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
            onChange('image', resData.url);
          } catch(err) { toast.error('Upload failed'); }
        }}/>
        {data.image && <img src={data.image} alt="preview" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200" />}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Base Price (₹) *</label>
        <input type="number" min="0" value={data.price} onChange={e => onChange('price', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Preview Color</label>
        <div className="flex gap-2 items-center">
          <input type="color" value={data.color} onChange={e => onChange('color', e.target.value)} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-1 flex-shrink-0" />
          <input value={data.color} onChange={e => onChange('color', e.target.value)} className="input-field text-sm py-2.5 font-mono flex-1" />
        </div>
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Suitable Skin Types</label>
      <div className="flex flex-wrap gap-1.5">
        {SKIN_TYPES.map(t => (
          <ChipToggle key={t} label={t} active={data.skinSuitable?.includes(t)}
            onClick={() => {
              const s = data.skinSuitable || [];
              onChange('skinSuitable', s.includes(t) ? s.filter(x=>x!==t) : [...s,t]);
            }} />
        ))}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Sort Order</label>
        <input type="number" min="0" value={data.sortOrder} onChange={e => onChange('sortOrder', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div className="flex items-end pb-0.5">
        <label className="flex items-center gap-2 cursor-pointer">
          <div onClick={() => onChange('isActive', !data.isActive)}
            className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${data.isActive ? 'bg-rose-500' : 'bg-gray-300'}`}
            style={{height:'22px'}}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-[3px] transition-all ${data.isActive ? 'left-5' : 'left-1'}`}/>
          </div>
          <span className="text-sm text-gray-700">Active</span>
        </label>
      </div>
    </div>
  </div>
);

// ── Shape Form ───────────────────────────────────────────────────────────────
const ShapeForm = ({ data, onChange }) => (
  <div className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
        <input value={data.name} onChange={e => onChange('name', e.target.value)} className="input-field text-sm py-2.5" placeholder="Heart" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Key *</label>
        <input value={data.key} onChange={e => onChange('key', e.target.value.toLowerCase().replace(/\s+/g,'_'))} className="input-field text-sm py-2.5 font-mono" placeholder="heart" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Icon (emoji)</label>
        <input value={data.icon} onChange={e => onChange('icon', e.target.value)} className="input-field text-sm py-2.5 text-2xl" placeholder="❤️" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Extra Price (₹)</label>
        <input type="number" min="0" value={data.priceAdd} onChange={e => onChange('priceAdd', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
      <input value={data.description} onChange={e => onChange('description', e.target.value)} className="input-field text-sm py-2.5" placeholder="Optional description" />
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Image</label>
      <div className="flex items-center gap-3">
        <input type="file" accept="image/*" className="text-xs" onChange={async e => {
          if (!e.target.files[0]) return;
          const fd = new FormData(); fd.append('image', e.target.files[0]);
          try {
            const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
            onChange('image', resData.url);
          } catch(err) { toast.error('Upload failed'); }
        }}/>
        {data.image && <img src={data.image} alt="preview" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200" />}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Sort Order</label>
        <input type="number" min="0" value={data.sortOrder} onChange={e => onChange('sortOrder', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div className="flex items-end pb-0.5">
        <label className="flex items-center gap-2 cursor-pointer">
          <div onClick={() => onChange('isActive', !data.isActive)}
            className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${data.isActive ? 'bg-rose-500' : 'bg-gray-300'}`}
            style={{height:'22px'}}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-[3px] transition-all ${data.isActive ? 'left-5' : 'left-1'}`}/>
          </div>
          <span className="text-sm text-gray-700">Active</span>
        </label>
      </div>
    </div>
  </div>
);

// ── Color Form ───────────────────────────────────────────────────────────────
const ColorForm = ({ data, onChange }) => (
  <div className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
        <input value={data.name} onChange={e => onChange('name', e.target.value)} className="input-field text-sm py-2.5" placeholder="Rose Pink" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Key *</label>
        <input value={data.key} onChange={e => onChange('key', e.target.value.toLowerCase().replace(/\s+/g,'_'))} className="input-field text-sm py-2.5 font-mono" placeholder="rose_pink" />
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Hex Color *</label>
      <div className="flex gap-3 items-center">
        <input type="color" value={data.hex} onChange={e => onChange('hex', e.target.value)}
          className="w-16 h-12 rounded-xl border border-gray-200 cursor-pointer p-1 flex-shrink-0" />
        <div className="flex-1">
          <input value={data.hex} onChange={e => onChange('hex', e.target.value)} className="input-field text-sm py-2.5 font-mono" placeholder="#FFB6C1" />
        </div>
        {/* Live preview */}
        <div className="w-12 h-12 rounded-xl border border-gray-200 flex-shrink-0 shadow-inner"
          style={{ background: data.hex }} />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Extra Price (₹)</label>
        <input type="number" min="0" value={data.priceAdd} onChange={e => onChange('priceAdd', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Sort Order</label>
        <input type="number" min="0" value={data.sortOrder} onChange={e => onChange('sortOrder', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
      <input value={data.description} onChange={e => onChange('description', e.target.value)} className="input-field text-sm py-2.5" placeholder="Natural earthy tone..." />
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Image/Texture</label>
      <div className="flex items-center gap-3">
        <input type="file" accept="image/*" className="text-xs" onChange={async e => {
          if (!e.target.files[0]) return;
          const fd = new FormData(); fd.append('image', e.target.files[0]);
          try {
            const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
            onChange('image', resData.url);
          } catch(err) { toast.error('Upload failed'); }
        }}/>
        {data.image && <img src={data.image} alt="preview" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200" />}
      </div>
    </div>
    <label className="flex items-center gap-2 cursor-pointer">
      <div onClick={() => onChange('isActive', !data.isActive)}
        className={`w-10 rounded-full relative cursor-pointer transition-colors ${data.isActive ? 'bg-rose-500' : 'bg-gray-300'}`}
        style={{height:'22px'}}>
        <div className={`w-4 h-4 bg-white rounded-full absolute top-[3px] transition-all ${data.isActive ? 'left-5' : 'left-1'}`}/>
      </div>
      <span className="text-sm text-gray-700">Active</span>
    </label>
  </div>
);

// ── Ingredient / Oil Form ────────────────────────────────────────────────────
const IngredientForm = ({ data, onChange, typeOptions, allBases }) => (
  <div className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
        <input value={data.name} onChange={e => onChange('name', e.target.value)} className="input-field text-sm py-2.5" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Type *</label>
        <select value={data.type} onChange={e => onChange('type', e.target.value)} className="input-field text-sm py-2.5">
          {typeOptions.map(t => <option key={t} value={t} className="capitalize">{t.replace('_',' ')}</option>)}
        </select>
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
      <input value={data.description} onChange={e => onChange('description', e.target.value)} className="input-field text-sm py-2.5" />
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Benefits <span className="text-gray-400">(comma-separated)</span></label>
      <input value={data.benefits} onChange={e => onChange('benefits', e.target.value)} className="input-field text-sm py-2.5" placeholder="Moisturizing, Anti-inflammatory" />
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">Image</label>
      <div className="flex items-center gap-3">
        <input type="file" accept="image/*" className="text-xs" onChange={async e => {
          if (!e.target.files[0]) return;
          const fd = new FormData(); fd.append('image', e.target.files[0]);
          try {
            const { data: resData } = await API.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'} });
            onChange('image', resData.url);
          } catch(err) { toast.error('Upload failed'); }
        }}/>
        {data.image && <img src={data.image} alt="preview" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200" />}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Price Add (₹)</label>
        <input type="number" min="0" value={data.priceAdd} onChange={e => onChange('priceAdd', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Preview Color</label>
        <div className="flex gap-2 items-center">
          <input type="color" value={data.color||'#E0E0E0'} onChange={e => onChange('color', e.target.value)} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-1 flex-shrink-0" />
          <input value={data.color||''} onChange={e => onChange('color', e.target.value)} className="input-field text-sm py-2.5 font-mono flex-1" />
        </div>
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Suitable Skin Types</label>
      <div className="flex flex-wrap gap-1.5">
        {SKIN_TYPES.map(t => (
          <ChipToggle key={t} label={t} active={data.skinSuitable?.includes(t)}
            onClick={() => {
              const s = data.skinSuitable||[];
              onChange('skinSuitable', s.includes(t) ? s.filter(x=>x!==t) : [...s,t]);
            }} />
        ))}
      </div>
    </div>
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1.5 block">
        Compatible Bases <span className="text-gray-400">(leave empty = works with all)</span>
      </label>
      <div className="flex flex-wrap gap-1.5">
        {allBases.map(b => (
          <ChipToggle key={b.key} label={b.name} active={data.compatibleBases?.includes(b.key)}
            onClick={() => {
              const s = data.compatibleBases||[];
              onChange('compatibleBases', s.includes(b.key) ? s.filter(x=>x!==b.key) : [...s,b.key]);
            }} />
        ))}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Sort Order</label>
        <input type="number" min="0" value={data.sortOrder} onChange={e => onChange('sortOrder', Number(e.target.value))} className="input-field text-sm py-2.5" />
      </div>
      <div className="flex items-end pb-0.5">
        <label className="flex items-center gap-2 cursor-pointer">
          <div onClick={() => onChange('isActive', !data.isActive)}
            className={`w-10 rounded-full relative cursor-pointer transition-colors ${data.isActive ? 'bg-rose-500' : 'bg-gray-300'}`}
            style={{height:'22px'}}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-[3px] transition-all ${data.isActive ? 'left-5' : 'left-1'}`}/>
          </div>
          <span className="text-sm text-gray-700">Active</span>
        </label>
      </div>
    </div>
  </div>
);

// ── Main Page Component ───────────────────────────────────────────────────────
const AdminBuilderOptions = () => {
  const [activeTab, setActiveTab]   = useState('bases');
  const [items, setItems]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData]     = useState({});
  const [saving, setSaving]         = useState(false);
  const [allBases, setAllBases]     = useState([]);
  // For incompatibility modal
  const [incompatModal, setIncompatModal] = useState(null);
  const [selectedIncompat, setSelectedIncompat] = useState([]);
  

  const [allShapes, setAllShapes] = useState([]);
  const [allColors, setAllColors] = useState([]);
  const [allIngredients, setAllIngredients] = useState([]);

  const isIngredientTab = activeTab === 'ingredients' || activeTab === 'oils';

  // ── API mapping ─────────────────────────────────────────────────────────────
  const getAPI = useCallback(() => {
    if (activeTab === 'bases')    return soapBaseAPI;
    if (activeTab === 'shapes')   return soapShapeAPI;
    if (activeTab === 'colors')   return soapColorAPI;
    return builderIngredientAPI;
  }, [activeTab]);

  const getTypeOptions = () =>
    activeTab === 'oils' ? ING_TYPES_OIL : ING_TYPES_ADDITIVE;

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAPI().getAll();
      const docs = res.data.data;
      const oilTypes = new Set(['essential_oil', 'fragrance']);
      const addTypes = new Set(['additive', 'exfoliant', 'clay', 'butter']);
      const filtered =
        activeTab === 'oils'      ? docs.filter(d => oilTypes.has(d.type)) :
        activeTab === 'ingredients' ? docs.filter(d => addTypes.has(d.type)) :
        docs;
      setItems(filtered);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [activeTab]); // eslint-disable-line

  useEffect(() => {
    fetchItems();
    
    // Load ALL options for the unified incompatibility modal
    Promise.all([
      soapBaseAPI.getAll(),
      soapShapeAPI.getAll(),
      soapColorAPI.getAll(),
      builderIngredientAPI.getAll()
    ]).then(([bases, shapes, colors, ingredients]) => {
      setAllBases(bases.data.data);
      setAllShapes(shapes.data.data);
      setAllColors(colors.data.data);
      setAllIngredients(ingredients.data.data);
    }).catch(console.error);
    
  }, [fetchItems]);

  // ── Open modal ──────────────────────────────────────────────────────────────
  const openCreate = () => {
    let empty;
    if (activeTab === 'bases')    empty = { ...emptyBase };
    else if (activeTab === 'shapes') empty = { ...emptyShape };
    else if (activeTab === 'colors') empty = { ...emptyColor };
    else empty = emptyIngredient(getTypeOptions()[0]);
    setEditingItem(null);
    setFormData(empty);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    const fd = { ...item };
    // Convert benefits array → comma string for textarea
    if (Array.isArray(fd.benefits)) fd.benefits = fd.benefits.join(', ');
    setEditingItem(item);
    setFormData(fd);
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingItem(null); };

  const setField = (key, val) => setFormData(p => ({ ...p, [key]: val }));

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!formData.name) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const payload = { ...formData };
      // Normalise benefits back to array for ingredients
      if (isIngredientTab && typeof payload.benefits === 'string') {
        payload.benefits = payload.benefits.split(',').map(b => b.trim()).filter(Boolean);
      }
      if (editingItem) {
        await getAPI().update(editingItem._id, payload);
        toast.success('Updated successfully!');
      } else {
        await getAPI().create(payload);
        toast.success('Created successfully!');
      }
      closeModal();
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await getAPI().remove(id);
      toast.success('Deleted');
      fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  // ── Toggle active ───────────────────────────────────────────────────────────
  const handleToggle = async (item) => {
    try {
      await getAPI().toggle(item._id);
      setItems(prev => prev.map(i => i._id === item._id ? { ...i, isActive: !i.isActive } : i));
    } catch { toast.error('Update failed'); }
  };

  // ── Reorder (move up/down) ──────────────────────────────────────────────────
  const moveItem = async (index, direction) => {
    const newItems = [...items];
    const swapIdx  = direction === 'up' ? index - 1 : index + 1;
    [newItems[index], newItems[swapIdx]] = [newItems[swapIdx], newItems[index]];
    // Update sortOrder fields
    newItems.forEach((item, i) => { item.sortOrder = i; });
    setItems(newItems);
    try {
      await getAPI().reorder(newItems.map((item, i) => ({ id: item._id, sortOrder: i })));
    } catch { toast.error('Reorder failed'); }
  };

  // ── Incompatibility modal ───────────────────────────────────────────────────
  const openIncompat = (item) => {
    setIncompatModal(item);
    setSelectedIncompat(item.incompatibleElements || []);
  };

  const saveIncompat = async () => {
    try {
      await getAPI().setIncompatible(incompatModal._id, { incompatibleElements: selectedIncompat });
      toast.success('Compatibility rules saved');
      setIncompatModal(null);
      fetchItems();
      
      // Update our unified lists silently to reflect across tabs
      if (activeTab === 'bases') setAllBases(prev => prev.map(i => i._id === incompatModal._id ? { ...i, incompatibleElements: selectedIncompat } : i));
      if (activeTab === 'shapes') setAllShapes(prev => prev.map(i => i._id === incompatModal._id ? { ...i, incompatibleElements: selectedIncompat } : i));
      if (activeTab === 'colors') setAllColors(prev => prev.map(i => i._id === incompatModal._id ? { ...i, incompatibleElements: selectedIncompat } : i));
      if (isIngredientTab) setAllIngredients(prev => prev.map(i => i._id === incompatModal._id ? { ...i, incompatibleElements: selectedIncompat } : i));
    } catch { toast.error('Save failed'); }
  };

  // Derive unified items
  const unifiedItems = [...allBases, ...allShapes, ...allColors, ...allIngredients];

  // ── Tab color helpers ───────────────────────────────────────────────────────
  const tabMeta = TABS.find(t => t.key === activeTab);

  return (
    <AdminLayout title="Builder Options">
      {/* Page header */}
      <div className="mb-6">
        <p className="text-sm text-gray-400 mt-1">
          Manage everything the customer can choose in the Custom Soap Builder — bases, shapes, colors, add-ons, and oils.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-white text-rose-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}>
            <span>{tab.emoji}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-400">
          {loading ? '…' : `${items.length} ${tabMeta?.label || ''}`}
        </span>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2.5">
          <FiPlus size={14}/> Add {tabMeta?.label?.replace(/s$/,'')}
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_,i)=><div key={i} className="skeleton h-16 rounded-xl"/>)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="text-5xl mb-3">{tabMeta?.emoji}</div>
          <h3 className="font-display font-semibold text-gray-700 mb-1">No {tabMeta?.label} yet</h3>
          <p className="text-gray-400 text-sm mb-5">Click "Add" to create the first one.</p>
          <button onClick={openCreate} className="btn-primary text-sm">
            <FiPlus size={14} className="inline mr-1"/> Add First {tabMeta?.label?.replace(/s$/,'')}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <ItemRow
              key={item._id}
              item={item}
              onEdit={openEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
              onMoveUp={()=>moveItem(idx,'up')}
              onMoveDown={()=>moveItem(idx,'down')}
              isFirst={idx===0}
              isLast={idx===items.length-1}
              colorSwatch={activeTab==='bases'?'color':activeTab==='colors'?'hex':activeTab==='ingredients'||activeTab==='oils'?'color':null}
              iconField={activeTab==='shapes'?'icon':null}
            />
          ))}
        </div>
      )}

      {/* Incompatibility button for ALL tabs */}
      {items.length > 0 && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-sm text-amber-700 font-medium mb-2">💡 Incompatibility Rules</p>
          <p className="text-xs text-amber-600 mb-3">
            Click the link icon <FiLink size={11} className="inline"/> on any item to set which other bases, shapes, colors, or ingredients it cannot be combined with.
          </p>
          <div className="flex flex-wrap gap-2">
            {items.map(item => (
              <button key={item._id} onClick={() => openIncompat(item)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white border border-amber-200 rounded-full hover:border-amber-400 transition-colors">
                <FiLink size={11}/>
                {item.name}
                {(item.incompatibleElements?.length||0) > 0 && (
                  <span className="bg-red-100 text-red-600 px-1.5 rounded-full">{item.incompatibleElements.length}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Create / Edit Modal ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {modalOpen && (
          <Modal
            title={`${editingItem ? 'Edit' : 'Add'} ${tabMeta?.label?.replace(/s$/, '')}`}
            onClose={closeModal}
          >
            {activeTab === 'bases' && <BaseForm data={formData} onChange={setField}/>}
            {activeTab === 'shapes' && <ShapeForm data={formData} onChange={setField}/>}
            {activeTab === 'colors' && <ColorForm data={formData} onChange={setField}/>}
            {(activeTab === 'ingredients' || activeTab === 'oils') && (
              <IngredientForm data={formData} onChange={setField}
                typeOptions={getTypeOptions()} allBases={allBases} />
            )}

            <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 text-sm flex-1 justify-center">
                {saving ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                ) : <FiSave size={14}/>}
                {saving ? 'Saving…' : editingItem ? 'Save Changes' : 'Create'}
              </button>
              <button onClick={closeModal} className="btn-outline text-sm">Cancel</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* ── Unified Incompatibility Modal ───────────────────────────────────────────── */}
      <AnimatePresence>
        {incompatModal && (
          <Modal 
            title={`Incompatibility — ${incompatModal.name}`} 
            subtitle={<>Select elements across all categories that <span className="text-red-500 font-medium">cannot</span> be used together with <strong>{incompatModal.name}</strong>.</>}
            onClose={() => setIncompatModal(null)}
          >
            <div className="space-y-4 pr-2 pb-2">
              {(() => {
                const isModalBase = !incompatModal.hex && !incompatModal.icon && !incompatModal.type;
                let availableItems = unifiedItems.filter(i => i._id !== incompatModal._id);
                
                if (isModalBase) {
                  availableItems = availableItems.filter(i => i.hex || i.icon || i.type);
                }

                const categories = {
                  'Soap Bases': [],
                  'Ingredients & Additives': [],
                  'Essential Oils': [],
                  'Colors': [],
                  'Shapes': []
                };

                availableItems.forEach(ing => {
                  if (ing.hex) categories.Colors.push(ing);
                  else if (ing.icon) categories.Shapes.push(ing);
                  else if (ing.type === 'essential_oil' || ing.type === 'fragrance') categories['Essential Oils'].push(ing);
                  else if (ing.type) categories['Ingredients & Additives'].push(ing);
                  else categories['Soap Bases'].push(ing);
                });

                return Object.entries(categories).map(([catName, items]) => {
                  if (items.length === 0) return null;
                  return (
                    <div key={catName} className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                      <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">{catName}</h4>
                      <div className="space-y-1">
                        {items.map(ing => (
                          <label key={ing._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white cursor-pointer transition-colors border border-transparent hover:border-gray-200 shadow-none hover:shadow-sm">
                            <input type="checkbox" checked={selectedIncompat.includes(ing._id)}
                              onChange={() => setSelectedIncompat(prev =>
                                prev.includes(ing._id) ? prev.filter(id=>id!==ing._id) : [...prev,ing._id]
                              )} className="accent-red-500 w-4 h-4"/>
                            {ing.hex || ing.color ? 
                              <div className="w-5 h-5 rounded-full flex-shrink-0 border border-gray-200"
                                style={{ background: ing.hex||ing.color||'#eee' }}/>
                              : <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 bg-white rounded-md text-sm border border-gray-100 shadow-sm">{ing.icon||'🧼'}</div>
                            }
                            <span className="text-sm text-gray-700 flex-1 font-medium">{ing.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
            <div className="flex gap-3 pt-4 sticky -bottom-5 bg-white pb-5 -mx-5 px-5 z-20 border-t border-gray-100 shadow-[0_-15px_20px_-10px_rgba(0,0,0,0.05)]">
              <button onClick={saveIncompat} className="btn-primary flex items-center gap-2 text-sm flex-1 justify-center">
                <FiSave size={14}/> Save Rules
              </button>
              <button onClick={() => setIncompatModal(null)} className="btn-outline text-sm">Cancel</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminBuilderOptions;
