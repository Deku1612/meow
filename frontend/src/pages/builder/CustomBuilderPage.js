import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { FiCheck, FiShoppingCart, FiChevronRight, FiChevronLeft, FiInfo, FiX } from 'react-icons/fi';
import { customSoapAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Choose Base', emoji: '🧴', desc: 'Foundation of your soap' },
  { id: 2, title: 'Add Ingredients', emoji: '🌿', desc: 'Boosters & additives' },
  { id: 3, title: 'Essential Oils', emoji: '💧', desc: 'Fragrance & benefits' },
  { id: 4, title: 'Pick Color', emoji: '🎨', desc: 'Personalise the look' },
  { id: 5, title: 'Choose Shape', emoji: '🔷', desc: 'Your preferred mold' },
  { id: 6, title: 'Gift Option', emoji: '🎁', desc: 'Make it special' },
];

// ── Live soap preview ─────────────────────────────────────────────────────────
const SoapPreview = ({ config, price, priceLoading }) => {
  const bgColor = config.colorHex || '#F5DEB3';
  const baseColor = config.baseColor || '#F5DEB3';
  const ingColors = config.ingredientColors || [];

  const shapeStyle = {
    round: '50%',
    heart: '50% 50% 50% 50% / 60% 60% 40% 40%',
    flower: '30% 70% 70% 30% / 30% 30% 70% 70%',
    star: '8px',
    rectangle: '16px',
    leaf: '50% 0% 50% 100% / 50% 50% 50% 50%',
  }[config.shapeKey] || '16px';

  return (
    <div className="sticky top-28">
      <div className="bg-white rounded-3xl border border-rose-100 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-gray-800 mb-5 text-center text-sm">Live Preview</h3>
        <div className="flex justify-center mb-5">
          <div className="relative w-36 h-36 transition-all duration-500"
            style={{
              borderRadius: shapeStyle,
              background: `linear-gradient(135deg, ${bgColor}, ${baseColor})`,
              boxShadow: `0 8px 32px ${bgColor}80`,
            }}>
            {ingColors.slice(0, 6).map((color, i) => (
              <div key={i} className="absolute w-3 h-3 rounded-full opacity-60 transition-all duration-300"
                style={{ background: color, top: `${18 + i * 15}%`, left: `${12 + (i % 3) * 28}%` }} />
            ))}
            <div className="absolute top-3 left-5 w-8 h-4 bg-white/30 rounded-full rotate-[-30deg]" />
            {config.isGift && (
              <div className="absolute -top-3 -right-3 w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center text-white text-sm shadow-lg">🎁</div>
            )}
          </div>
        </div>
        <div className="space-y-1.5 mb-4">
          {config.baseName && <Row label="Base" value={config.baseName} />}
          {config.ingNames && <Row label="Add-ons" value={config.ingNames} />}
          {config.oilNames && <Row label="Oils" value={config.oilNames} />}
          {config.colorName && <Row label="Color" value={config.colorName} />}
          {config.shapeName && <Row label="Shape" value={config.shapeName} />}
          {config.isGift && <Row label="Gift" value="Yes ✨" />}
        </div>
        <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
          <span className="text-gray-600 font-medium text-sm">Total Price</span>
          <span className="font-display text-2xl font-bold text-rose-500">
            {priceLoading ? '…' : `₹${price}`}
          </span>
        </div>
        <p className="text-xs text-gray-400 text-center mt-1">For 100g handcrafted bar</p>
      </div>
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between items-start text-sm gap-3">
    <span className="text-gray-400 mt-0.5 whitespace-nowrap">{label}</span>
    <span className="font-medium text-gray-700 text-right leading-snug">{value}</span>
  </div>
);

// ── Main Builder ──────────────────────────────────────────────────────────────
const CustomBuilderPage = () => {
  const { addToCart } = useCart();
  const [step, setStep] = useState(1);
  const [highestStep, setHighestStep] = useState(1);
  const [builderData, setBuilderData] = useState(null);
  const location = useLocation();
  const editConfig = location.state?.editConfig;
  const [loading, setLoading] = useState(true);
  const [price, setPrice] = useState(0);
  const [priceLoading, setPriceLoading] = useState(false);
  const [qty, setQty] = useState(1);
  const [infoModalItem, setInfoModalItem] = useState(null);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  // Selection state (uses MongoDB _ids throughout)
  const [selectedBase, setSelectedBase] = useState(null);   // full base object
  const [selectedIngs, setSelectedIngs] = useState([]);     // array of objects
  const [selectedOils, setSelectedOils] = useState([]);     // array of objects
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedShape, setSelectedShape] = useState(null);
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  // const [compatIngredients, setCompatIngredients] = useState([]);

  // Load builder config from DB
  useEffect(() => {
    customSoapAPI.getConfig()
      .then(res => setBuilderData(res.data.config))
      .catch(() => toast.error('Failed to load builder'))
      .finally(() => setLoading(false));
  }, []);

  // Pre-load data if editing a past custom soap
  useEffect(() => {
    if (builderData && editConfig) {
      const { bases = [], additives = [], essentialOils = [], colors = [], shapes = [] } = builderData;

      const b = bases.find(x => x.name === editConfig.base);
      if (b) setSelectedBase(b);

      const ing = additives.filter(x => editConfig.ingredients?.includes(x.name));
      setSelectedIngs(ing);

      const oils = essentialOils.filter(x => editConfig.essentialOils?.includes(x.name) || editConfig.oils?.includes(x.name));
      setSelectedOils(oils);

      const col = colors.find(x => x.name === editConfig.color);
      if (col) setSelectedColor(col);

      const shp = shapes.find(x => x.name === editConfig.shape);
      if (shp) setSelectedShape(shp);

      setIsGift(editConfig.isGift || false);
      setGiftMessage(editConfig.giftMessage || '');

      setTimeout(() => {
        setStep(6);
        setHighestStep(6);
      }, 100);

      // Clear state so it doesn't re-trigger aggressively on reload
      window.history.replaceState({}, document.title);
    }
  }, [builderData, editConfig]);

  // Fetch compatible ingredients when base is chosen
  useEffect(() => {
    if (selectedBase && step >= 2) {
      const selectedIds = selectedIngs.map(i => i._id).join(',');
      customSoapAPI.getCompatible(selectedBase._id, selectedIds)
        .then(res => {
          // filter to additives only for step 2
          const adds = res.data.ingredients.filter(i =>
            ['additive', 'exfoliant', 'clay', 'butter'].includes(i.type)
          );
          setCompatIngredients(adds);
        })
        .catch(() => { });
    }
  }, [selectedBase, selectedIngs, step]);

  // Recalculate price
  useEffect(() => {
    if (!selectedBase) return;
    setPriceLoading(true);
    customSoapAPI.calculatePrice({
      baseId: selectedBase._id,
      ingredientIds: selectedIngs.map(i => i._id),
      essentialOilIds: selectedOils.map(o => o._id),
      colorId: selectedColor?._id,
      shapeId: selectedShape?._id,
      isGift,
    })
      .then(res => setPrice(res.data.breakdown.total))
      .catch(() => { })
      .finally(() => setPriceLoading(false));
  }, [selectedBase, selectedIngs, selectedOils, selectedColor, selectedShape, isGift]);

  const toggleIngredient = (ing) => {
    if (ing.isDisabled) { toast.error(ing.disabledReason || 'Not compatible'); return; }

    setSelectedIngs(prev => {
      const isSelected = prev.find(i => i._id === ing._id);
      if (isSelected) return prev.filter(i => i._id !== ing._id);

      // Before adding, double check if it causes any existing selection to become invalid
      // (This shouldn't happen if UI disabled it, but just in case)
      return [...prev, ing];
    });
  };

  const toggleOil = (oil) => {
    setSelectedOils(prev =>
      prev.find(o => o._id === oil._id)
        ? prev.filter(o => o._id !== oil._id)
        : [...prev, oil]
    );
  };

  const handleAddToCart = async () => {
    if (!selectedBase) { toast.error('Please select a base first!'); return; }
    const customSoapConfig = {
      base: selectedBase.name,
      ingredients: selectedIngs.map(i => i.name),
      essentialOils: selectedOils.map(o => o.name),
      color: selectedColor?.name || 'Natural',
      shape: selectedShape?.name || 'Rectangle',
      isGift,
      giftMessage,
      basePrice: price,
    };
    await addToCart({ isCustom: true, customSoapConfig, quantity: qty });
  };

  if (loading) return (
    <div className="pt-24 flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-rose-300 border-t-rose-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading builder…</p>
      </div>
    </div>
  );

  const { bases = [], additives = [], essentialOils = [], colors = [], shapes = [], builderSteps = [] } = builderData || {};

  const activeSteps = STEPS.map(defaultStep => {
    const found = builderSteps?.find(s => s.id === defaultStep.id);
    return found ? { ...defaultStep, title: found.title, emoji: found.emoji } : defaultStep;
  });

  // Preview config object
  const previewConfig = {
    baseName: selectedBase?.name,
    baseColor: selectedBase?.color,
    colorHex: selectedColor?.hex,
    colorName: selectedColor?.name,
    shapeName: selectedShape?.name,
    shapeKey: selectedShape?.key,
    ingNames: selectedIngs.length > 0 ? selectedIngs.map(i => i.name).join(', ') : null,
    oilNames: selectedOils.length > 0 ? selectedOils.map(i => i.name).join(', ') : null,
    ingredientColors: selectedIngs.map(i => i.color).filter(Boolean),
    isGift,
  };

  const globalSelected = [selectedBase, selectedColor, selectedShape, ...selectedIngs, ...selectedOils].filter(Boolean);

  const getCompatStatus = (item) => {
    const itemId = String(item._id);
    for (const sel of globalSelected) {
      if (String(sel._id) === itemId) continue;
      const isIncompat =
        (sel.incompatibleElements?.includes(itemId)) ||
        (item.incompatibleElements?.includes(String(sel._id)));

      if (isIncompat) {
        return { isCompatible: false, disabledReason: `Clashes with ${sel.name}` };
      }
    }
    return { isCompatible: true, disabledReason: '' };
  };

  return (
    <>
      {infoModalItem && <DetailsModal item={infoModalItem} onClose={() => setInfoModalItem(null)} />}
      <div className="pt-24 pb-20 min-h-screen bg-cream-50">
        <div className="page-container">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-3">
              Build Your Custom Soap ✨
            </h1>
            <p className="text-gray-500 max-w-xl mx-auto">
              Every option below is managed by the admin — new bases, oils, shapes, and colors appear here automatically.
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center mb-12 overflow-x-auto pb-2">
            <div className="flex items-center gap-1">
              {activeSteps.map((s, i) => (
                <React.Fragment key={s.id}>
                  <button
                    onClick={() => s.id <= highestStep && setStep(s.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[70px] ${step === s.id ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' :
                      s.id <= highestStep ? 'bg-rose-50 text-rose-500 cursor-pointer hover:bg-rose-100' :
                        'bg-white text-gray-300 cursor-not-allowed'
                      }`}>
                    <span className="text-lg">{s.emoji}</span>
                    <span className="text-xs font-medium text-center leading-tight">{s.title}</span>
                    {s.id <= highestStep && step !== s.id && <FiCheck size={10} />}
                  </button>
                  {i < activeSteps.length - 1 && (
                    <div className={`w-5 h-0.5 ${activeSteps[i + 1].id <= highestStep ? 'bg-rose-300' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Step content */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                <motion.div key={step}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">

                  {/* STEP 1 — Base */}
                  {step === 1 && (
                    <StepSection title={activeSteps[0]?.title || "Choose Your Soap Base"}
                      desc="The base determines your soap's core properties.">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {bases.length === 0 && (
                          <p className="text-gray-400 text-sm col-span-full text-center py-8">
                            No bases configured yet. Ask admin to add some!
                          </p>
                        )}
                        {bases.map(base => {
                          const { isCompatible, disabledReason } = getCompatStatus(base);
                          return (
                            <button key={base._id} onClick={() => {
                              if (!isCompatible) { toast.error(disabledReason); return; }
                              if (selectedBase?._id !== base._id) {
                                setSelectedBase(base);
                                setSelectedIngs([]);
                                setSelectedOils([]);
                                setSelectedColor(null);
                                setSelectedShape(null);
                              }
                            }}
                              className={`p-4 rounded-2xl border-2 text-left transition-all relative ${!isCompatible ? 'opacity-50 grayscale bg-gray-50 border-gray-100 cursor-not-allowed' :
                                selectedBase?._id === base._id ? 'border-rose-400 bg-rose-50 shadow-md' : 'border-gray-100 hover:border-rose-200'
                                }`}>
                              {base.image ? (
                                <img src={base.image} alt={base.name} className="w-10 h-10 rounded-full mb-3 shadow-inner object-cover" />
                              ) : (
                                <div className="w-10 h-10 rounded-full mb-3 shadow-inner" style={{ background: base.color }} />
                              )}
                              <div className="font-semibold text-gray-800 text-sm leading-tight mb-1 flex items-start justify-between gap-1">
                                <span className="flex-1">{base.name}</span>
                                <button onClick={(e) => { e.stopPropagation(); setInfoModalItem(base); }} className="text-gray-400 hover:text-rose-500 p-0.5 z-20 transition-colors bg-white/50 rounded-full"><FiInfo size={14} /></button>
                              </div>
                              {base.description && <div className="text-xs text-gray-400 mb-2 line-clamp-2">{base.description}</div>}
                              <div className="font-bold text-rose-500 text-sm">₹{base.price}</div>

                              {!isCompatible ? (
                                <span className="text-xs text-red-400 absolute bottom-3 right-3">✗</span>
                              ) : (
                                selectedBase?._id === base._id && <FiCheck className="text-rose-500 absolute bottom-3 right-3" size={14} />
                              )}

                              {!isCompatible && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl opacity-0 hover:opacity-100 transition-all cursor-not-allowed z-10">
                                  <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded-lg border border-red-100 text-center shadow-sm">
                                    ⚠️ {disabledReason}
                                  </span>
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </StepSection>
                  )}

                  {/* STEP 2 — Ingredients */}
                  {step === 2 && (
                    <StepSection title={activeSteps[1]?.title || "Add Ingredients"}
                      desc={`Boosters & additives compatible with your ${selectedBase?.name} base.`}>
                      <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs rounded-lg px-3 py-2 mb-4">
                        💡 Greyed-out ingredients are not compatible with your current selections.
                      </div>
                      <IngredientGrid
                        items={additives}
                        selectedBase={selectedBase}
                        selected={selectedIngs}
                        globalSelected={globalSelected}
                        onToggle={toggleIngredient}
                        onInfo={setInfoModalItem}
                        selectedColor="rose"
                      />
                    </StepSection>
                  )}

                  {/* STEP 3 — Essential Oils */}
                  {step === 3 && (
                    <StepSection title={activeSteps[2]?.title || "Essential Oils & Fragrance"}
                      desc="Choose oils for fragrance and skin benefits.">
                      <IngredientGrid
                        items={essentialOils}
                        selectedBase={selectedBase}
                        selected={selectedOils}
                        globalSelected={globalSelected}
                        onToggle={toggleOil}
                        onInfo={setInfoModalItem}
                        selectedColor="purple"
                      />
                    </StepSection>
                  )}

                  {/* STEP 4 — Color */}
                  {step === 4 && (
                    <StepSection title={activeSteps[3]?.title || "Pick a Color"}
                      desc="Choose a natural colorant for your soap.">
                      {colors.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No colors configured yet.</p>}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {colors.map(color => {
                          const { isCompatible, disabledReason } = getCompatStatus(color);
                          return (
                            <button key={color._id} onClick={() => {
                              if (!isCompatible) { toast.error(disabledReason); return; }
                              setSelectedColor(color)
                            }}
                              className={`p-4 rounded-2xl border-2 text-center transition-all relative ${!isCompatible ? 'opacity-50 grayscale bg-gray-50 border-gray-100 cursor-not-allowed' :
                                selectedColor?._id === color._id ? 'border-gray-800 shadow-lg' : 'border-gray-100 hover:border-gray-300'
                                }`}>
                              {color.image ? (
                                <img src={color.image} alt={color.name} className="w-14 h-14 rounded-full mx-auto mb-3 shadow-md object-cover" />
                              ) : (
                                <div className="w-14 h-14 rounded-full mx-auto mb-3 shadow-md" style={{ background: color.hex }} />
                              )}
                              <div className="text-sm font-medium text-gray-700 flex items-center justify-center gap-1.5">
                                {color.name}
                                <button onClick={(e) => { e.stopPropagation(); setInfoModalItem(color); }} className="text-gray-400 hover:text-rose-500 transition-colors z-20"><FiInfo size={14} /></button>
                              </div>
                              {color.priceAdd > 0 && <div className="text-xs text-rose-500 mt-1">+₹{color.priceAdd}</div>}

                              {!isCompatible ? (
                                <span className="text-xs text-red-400 absolute top-2 right-2">✗</span>
                              ) : (
                                selectedColor?._id === color._id && <FiCheck className="mx-auto text-gray-800 absolute top-2 right-2" size={14} />
                              )}

                              {!isCompatible && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl opacity-0 hover:opacity-100 transition-all cursor-not-allowed z-10">
                                  <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded-lg border border-red-100 text-center shadow-sm">
                                    ⚠️ {disabledReason}
                                  </span>
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </StepSection>
                  )}

                  {/* STEP 5 — Shape */}
                  {step === 5 && (
                    <StepSection title={activeSteps[4]?.title || "Choose Your Shape"}
                      desc="Different shapes for different vibes.">
                      {shapes.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No shapes configured yet.</p>}
                      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                        {shapes.map(shape => {
                          const { isCompatible, disabledReason } = getCompatStatus(shape);
                          return (
                            <button key={shape._id} onClick={() => {
                              if (!isCompatible) { toast.error(disabledReason); return; }
                              setSelectedShape(shape)
                            }}
                              className={`p-5 rounded-2xl border-2 text-center transition-all hover:shadow-md relative overflow-hidden ${!isCompatible ? 'opacity-50 grayscale bg-gray-50 border-gray-100 cursor-not-allowed' :
                                selectedShape?._id === shape._id ? 'border-rose-400 bg-rose-50' : 'border-gray-100 hover:border-rose-200'
                                }`}>
                              {shape.image ? (
                                <img src={shape.image} alt={shape.name} className="w-12 h-12 mx-auto mb-2 object-cover" />
                              ) : (
                                <div className="text-3xl mb-2">{shape.icon}</div>
                              )}
                              <div className="text-xs font-medium text-gray-600 flex items-center justify-center gap-1.5">
                                {shape.name}
                                <button onClick={(e) => { e.stopPropagation(); setInfoModalItem(shape); }} className="text-gray-400 hover:text-rose-500 transition-colors z-20"><FiInfo size={14} /></button>
                              </div>
                              {shape.priceAdd > 0 && <div className="text-xs text-rose-500 mt-0.5">+₹{shape.priceAdd}</div>}

                              {!isCompatible && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl opacity-0 hover:opacity-100 transition-all cursor-not-allowed z-10">
                                  <span className="text-[10px] leading-tight text-red-500 font-medium bg-red-50 px-1 py-1 rounded border border-red-100 text-center shadow-sm">
                                    ⚠️ Classhes
                                  </span>
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </StepSection>
                  )}

                  {/* STEP 6 — Gift */}
                  {step === 6 && (
                    <StepSection title={activeSteps[5]?.title || "Gift Packaging?"} desc="Add beautiful gift packaging for someone special (+₹50)">
                      <div className="grid grid-cols-2 gap-4 mb-5">
                        {[
                          { val: true, icon: '🎁', label: 'Yes, add gift wrap!', sub: '+₹50' },
                          { val: false, icon: '🧼', label: 'No, standard pack', sub: 'Free' },
                        ].map(opt => (
                          <button key={String(opt.val)} onClick={() => setIsGift(opt.val)}
                            className={`p-6 rounded-2xl border-2 text-center transition-all ${isGift === opt.val ? 'border-rose-400 bg-rose-50' : 'border-gray-100 hover:border-rose-200'
                              }`}>
                            <div className="text-4xl mb-2">{opt.icon}</div>
                            <div className="font-semibold text-gray-800 text-sm">{opt.label}</div>
                            <div className="text-sm text-rose-500 font-medium">{opt.sub}</div>
                          </button>
                        ))}
                      </div>
                      {isGift && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Gift Message (optional)</label>
                          <textarea value={giftMessage} onChange={e => setGiftMessage(e.target.value)}
                            placeholder="Write a heartfelt message…" rows={3}
                            className="input-field resize-none" />
                        </motion.div>
                      )}

                      {/* Benefits Summary */}
                      {(() => {
                        const allBenefits = [...new Set([
                          ...(selectedBase?.benefits || []),
                          ...selectedIngs.flatMap(i => i.benefits || []),
                          ...selectedOils.flatMap(o => o.benefits || [])
                        ])];
                        if (allBenefits.length > 0) return (
                          <div className="bg-green-50 rounded-2xl p-5 mt-6 border border-green-100">
                            <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2"><FiCheck /> Benefits of your Custom Soap</h4>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-green-700">
                              {allBenefits.map((b, i) => <li key={i} className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-400" /> {b}</li>)}
                            </ul>
                          </div>
                        );
                        return null;
                      })()}

                      {/* Qty + Add to Cart */}
                      <div className="mt-7 p-5 bg-rose-50 rounded-2xl border border-rose-100">
                        <div className="flex items-center justify-between mb-4">
                          <span className="font-semibold text-gray-800">Quantity</span>
                          <div className="flex items-center border border-rose-200 rounded-full overflow-hidden bg-white">
                            <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 flex items-center justify-center hover:bg-rose-50">-</button>
                            <span className="w-10 text-center font-bold">{qty}</span>
                            <button onClick={() => setQty(qty + 1)} className="w-9 h-9 flex items-center justify-center hover:bg-rose-50">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="font-semibold text-gray-800">Total</span>
                          <span className="font-display text-2xl font-bold text-rose-500">
                            {priceLoading ? '…' : `₹${price * qty}`}
                          </span>
                        </div>
                        <div className="flex items-start gap-2 mb-4 bg-white/50 p-2 rounded-xl text-left border border-rose-100/50">
                          <input type="checkbox" id="customPolicy" checked={agreedToPolicy} onChange={e => setAgreedToPolicy(e.target.checked)} className="mt-0.5 w-4 h-4 text-rose-500 rounded border-gray-300 focus:ring-rose-500 cursor-pointer shrink-0" />
                          <label htmlFor="customPolicy" className="text-xs text-gray-600 leading-relaxed cursor-pointer">
                            I agree to the <span onClick={(e) => { e.preventDefault(); window.open('/policy', '_blank'); }} className="text-rose-500 hover:underline">Return & Refund Policy</span>. Note: custom soaps are tailored to you and cannot be returned.
                          </label>
                        </div>
                        <button onClick={handleAddToCart} disabled={!agreedToPolicy} className="btn-primary w-full flex items-center justify-center gap-2">
                          <FiShoppingCart size={16} /> Add Custom Soap to Cart
                        </button>
                      </div>
                    </StepSection>
                  )}

                  {/* Navigation */}
                  <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
                    <button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}
                      className="btn-outline flex items-center gap-2 disabled:opacity-30">
                      <FiChevronLeft size={16} /> Previous
                    </button>
                    {step < 6 && (
                      <button onClick={() => {
                        if (step === 1 && !selectedBase) { toast.error('Please select a base first!'); return; }
                        setHighestStep(Math.max(highestStep, step + 1));
                        setStep(step + 1);
                      }} className="btn-primary flex items-center gap-2">
                        Next <FiChevronRight size={16} />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sidebar preview */}
            <div className="lg:col-span-1">
              <SoapPreview config={previewConfig} price={price} priceLoading={priceLoading} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const StepSection = ({ title, desc, children }) => (
  <>
    <h2 className="font-display text-2xl font-bold text-gray-900 mb-1">{title}</h2>
    <p className="text-gray-500 text-sm mb-6">{desc}</p>
    {children}
  </>
);

const IngredientGrid = ({ items, selected, onToggle, onInfo, selectedColor, selectedBase, globalSelected = [] }) => {
  const selIds = new Set(selected.map(i => i._id));

  const activeClass = selectedColor === 'purple'
    ? 'border-purple-400 bg-purple-50'
    : 'border-rose-400 bg-rose-50';

  const checkClass = selectedColor === 'purple'
    ? 'bg-purple-500'
    : 'bg-rose-500';

  const priceClass = selectedColor === 'purple'
    ? 'text-purple-500'
    : 'text-rose-500';

  if (items.length === 0) {
    return (
      <p className="text-gray-400 text-sm text-center py-10">
        No options configured yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {items.map((ing) => {
        const isSelected = selIds.has(ing._id);

        let isCompatible = true;
        let disabledReason = '';

        if (selectedBase && ing.compatibleBases?.length && !ing.compatibleBases.includes(selectedBase.key)) {
          isCompatible = false;
          disabledReason = `Not compatible with ${selectedBase.name}`;
        } else {
          for (const sel of globalSelected) {
            if (String(sel._id) === String(ing._id)) continue;

            const isIncompat =
              (sel.incompatibleElements?.includes(String(ing._id))) ||
              (ing.incompatibleElements?.includes(String(sel._id)));

            if (isIncompat) {
              isCompatible = false;
              disabledReason = `Clashes with ${sel.name}`;
              break;
            }
          }
        }

        return (
          <div
            key={ing._id}
            onClick={() => {
              if (!isCompatible) {
                toast.error(disabledReason || "Not compatible with your current selections 😢");
                return;
              }
              onToggle(ing);
            }}
            className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all relative ${!isCompatible
              ? 'opacity-50 grayscale bg-gray-50 border-gray-100 cursor-not-allowed'
              : isSelected
                ? activeClass
                : 'border-gray-100 hover:border-rose-100 cursor-pointer'
              }`}
          >
            {/* COLOR DOT or Image */}
            {ing.image ? (
              <img src={ing.image} alt={ing.name} className="w-8 h-8 rounded-full border border-white shadow-sm object-cover" />
            ) : (
              <div
                className="w-8 h-8 rounded-full border border-white shadow-sm"
                style={{ background: ing.color || '#eee' }}
              />
            )}

            {/* TEXT */}
            <div className="flex-1">
              <div className="font-medium text-sm text-gray-800 flex items-center gap-1.5">
                {ing.name}
                <button onClick={(e) => { e.stopPropagation(); onInfo && onInfo(ing); }} className="text-gray-400 hover:text-rose-500 transition-colors z-20"><FiInfo size={14} /></button>
              </div>

              {ing.benefits?.length > 0 && (
                <div className="text-xs text-gray-400">
                  {ing.benefits.slice(0, 2).join(' · ')}
                </div>
              )}
            </div>

            {/* PRICE + CHECK */}
            <div className="text-right">
              {ing.priceAdd > 0 && (
                <div className={`text-xs ${priceClass}`}>
                  +₹{ing.priceAdd}
                </div>
              )}

              {!isCompatible ? (
                <span className="text-xs text-red-400">✗</span>
              ) : (
                isSelected && (
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-1 ml-auto ${checkClass}`}>
                    <FiCheck size={10} className="text-white" />
                  </div>
                )
              )}
            </div>

            {/* 🔥 HOVER WARNING */}
            {!isCompatible && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl opacity-0 hover:opacity-100 transition-all cursor-not-allowed">
                <span className="text-xs text-red-500 font-medium bg-red-50 px-3 py-1 rounded-full border border-red-100 shadow-sm">
                  ⚠️ {disabledReason || 'Not compatible'}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const DetailsModal = ({ item, onClose }) => {
  if (!item) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.92, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0, y: 20 }}
        className="relative bg-white rounded-3xl w-full max-w-sm shadow-2xl z-10 overflow-hidden flex flex-col max-h-[85vh]">
        <div className="bg-rose-50 p-6 flex flex-col items-center justify-center text-center relative border-b border-rose-100 flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/50 hover:bg-white rounded-full transition-colors">
            <FiX className="text-gray-600" />
          </button>
          {item.image ? (
            <img src={item.image} alt={item.name} className="w-20 h-20 rounded-full shadow-md object-cover mb-3 bg-white" />
          ) : item.icon ? (
            <div className="w-20 h-20 rounded-full shadow-md bg-white flex items-center justify-center text-4xl mb-3">{item.icon}</div>
          ) : (
            <div className="w-20 h-20 rounded-full shadow-md mb-3 border-2 border-white" style={{ background: item.color || item.hex || '#eee' }} />
          )}
          <h3 className="font-display font-bold text-xl text-gray-900">{item.name}</h3>
          {(item.price || item.priceAdd) > 0 && (
            <div className="text-rose-500 font-bold mt-1 text-sm">{item.price ? `₹${item.price}` : `+₹${item.priceAdd}`}</div>
          )}
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {item.description && (
            <div className="mb-5">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">About</h4>
              <p className="text-gray-700 text-sm leading-relaxed">{item.description}</p>
            </div>
          )}
          {item.benefits?.length > 0 && (
            <div className="mb-5">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Benefits</h4>
              <ul className="space-y-1.5">
                {item.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><FiCheck className="text-green-500 mt-0.5 flex-shrink-0" /> <span className="leading-tight">{b}</span></li>
                ))}
              </ul>
            </div>
          )}
          {item.skinSuitable?.length > 0 && (
            <div>
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Suitable For</h4>
              <div className="flex flex-wrap gap-1.5">
                {item.skinSuitable.map(s => <span key={s} className="px-2 py-1 bg-gray-50 text-gray-600 text-[11px] font-medium rounded capitalize border border-gray-100">{s}</span>)}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
};

export default CustomBuilderPage;