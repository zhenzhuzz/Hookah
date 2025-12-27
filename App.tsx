
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Heart,
  User,
  Globe,
  X,
  Plus,
  Minus,
  Box,
  Image as ImageIcon,
  CreditCard,
  Truck,
  Check,
  Package,
  MapPin,
  Clock,
  ChevronRight,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { PRODUCTS, FALLBACK_MODEL_URL } from './constants';
import { Language, Product, CartItem, PageType, Order, ShippingAddress, PaymentInfo } from './types';
import { translations } from './translations';
import { useSoundEffects } from './useSoundEffects';
import {
  generateOrderNumber,
  generateTrackingNumber,
  generateMockOrder,
  triggerConfetti,
  formatDate,
  formatDateTime,
  formatCardNumber,
  formatExpiryDate,
  getCardType
} from './utils';

// --- 气泡背景组件 ---
const BubbleBackground: React.FC = () => {
  const bubbles = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: ['small', 'medium', 'large'][Math.floor(Math.random() * 3)] as 'small' | 'medium' | 'large'
    })), []
  );

  return (
    <div className="bubble-container">
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className={`bubble ${bubble.size}`}
          style={{
            left: `${bubble.left}%`,
            animationDelay: `${bubble.delay}s`,
            animationDuration: `${bubble.duration}s`
          }}
        />
      ))}
    </div>
  );
};

// --- 图片组件（带加载状态） ---
const ProductImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="relative w-full h-full">
      {!loaded && !error && (
        <div className="absolute inset-0 skeleton" />
      )}
      <img
        src={error ? '/images/placeholder.png' : src}
        alt={alt}
        className={`${className} ${loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
      />
    </div>
  );
};

// --- Header 组件 ---
const Header: React.FC<{
  lang: Language;
  setLang: (l: Language) => void;
  cartCount: number;
  favCount: number;
  onCartClick: () => void;
}> = ({ lang, setLang, cartCount, favCount, onCartClick }) => {
  const t = translations[lang];
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-header h-20 px-6 md:px-12 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <h1 className="text-2xl font-bold tracking-tighter serif uppercase">Artisan</h1>
        <nav className="hidden md:flex gap-6 text-sm font-medium opacity-70">
          <button className="hover:opacity-100 transition-opacity">Collections</button>
          <button className="hover:opacity-100 transition-opacity">Archive</button>
          <button className="hover:opacity-100 transition-opacity">Studio</button>
        </nav>
      </div>

      <div className="flex items-center gap-4 md:gap-8">
        <button
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-3 py-1 border border-[#2D241E]/10 rounded-full hover:bg-[#2D241E] hover:text-white transition-all"
        >
          <Globe size={14} />
          {lang === 'en' ? 'CN' : 'EN'}
        </button>

        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 hover:text-[#C5A47E] transition-colors">
            <User size={20} />
            <span className="hidden lg:inline text-xs font-bold uppercase tracking-widest">{t.nav_login}</span>
          </button>
          <button className="relative flex items-center gap-2 hover:text-[#C5A47E] transition-colors">
            <Heart size={20} />
            {favCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#C5A47E] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {favCount}
              </span>
            )}
          </button>
          <button
            onClick={onCartClick}
            className="relative flex items-center gap-2 hover:text-[#C5A47E] transition-colors"
          >
            <ShoppingBag size={20} />
            <span className="hidden lg:inline text-xs font-bold uppercase tracking-widest">{t.nav_cart}</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#2D241E] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

// --- 产品详情弹窗 ---
const ProductModal: React.FC<{
  product: Product | null;
  onClose: () => void;
  lang: Language;
  onAddToCart: (p: Product) => void;
  onLike: (id: string) => void;
  isLiked: boolean;
}> = ({ product, onClose, lang, onAddToCart, onLike, isLiked }) => {
  const [viewMode, setViewMode] = useState<'image' | '3d'>('image');
  const t = translations[lang];
  const { playAddToCart } = useSoundEffects();

  if (!product) return null;

  const handleAddToCart = () => {
    playAddToCart();
    onAddToCart(product);
  };

  const handleLike = () => {
    onLike(product.id);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8"
      >
        <div className="absolute inset-0 bg-[#2D241E]/40 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ y: 50, scale: 0.95 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 50, scale: 0.95 }}
          className="relative w-full max-w-6xl bg-[#F8F5F2] shadow-2xl overflow-hidden rounded-lg flex flex-col md:flex-row max-h-[90vh]"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-10 text-[#2D241E] hover:rotate-90 transition-transform p-2 bg-white/50 rounded-full"
          >
            <X size={24} />
          </button>

          {/* 左侧：图片/3D 视图 */}
          <div className="w-full md:w-3/5 bg-[#F1EDE9] relative flex items-center justify-center min-h-[400px]">
            {viewMode === 'image' ? (
              <ProductImage
                src={product.image}
                alt={product.name[lang]}
                className="w-full h-full object-cover"
              />
            ) : (
              // @ts-ignore
              <model-viewer
                src={product.model || FALLBACK_MODEL_URL}
                camera-controls
                auto-rotate
                ar
                style={{ width: '100%', height: '100%', minHeight: '400px' }}
              />
            )}

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
              <button
                onClick={() => setViewMode('image')}
                className={`flex items-center gap-2 px-6 py-2 rounded-full text-xs font-bold uppercase transition-all ${viewMode === 'image' ? 'bg-[#2D241E] text-white' : 'bg-white text-[#2D241E] hover:bg-gray-100'}`}
              >
                <ImageIcon size={14} /> {t.view_image}
              </button>
              <button
                onClick={() => setViewMode('3d')}
                className={`flex items-center gap-2 px-6 py-2 rounded-full text-xs font-bold uppercase transition-all ${viewMode === '3d' ? 'bg-[#2D241E] text-white' : 'bg-white text-[#2D241E] hover:bg-gray-100'}`}
              >
                <Box size={14} /> {t.view_3d}
              </button>
            </div>
          </div>

          {/* 右侧：产品详情 */}
          <div className="w-full md:w-2/5 p-8 md:p-12 overflow-y-auto bg-white">
            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-[#F1EDE9] uppercase tracking-widest">
                    {product.id}
                  </span>
                  <span className={`badge-theme ${product.theme}`}>
                    {product.theme}
                  </span>
                </div>
                <h2 className="text-3xl serif mb-2">{product.name[lang]}</h2>
                <p className="text-sm text-[#2D241E]/60 mb-2">{product.fullName[lang]}</p>
                <p className="text-2xl text-[#C5A47E] font-light">${product.price.toLocaleString()}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#2D241E]/40 mb-3">{t.the_craft}</h3>
                <p className="text-[#2D241E]/80 leading-relaxed text-sm">
                  {product.story[lang]}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 py-6 border-y border-[#2D241E]/5">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#2D241E]/40 mb-1">{t.size}</h4>
                  <p className="text-sm">{product.specs.size}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#2D241E]/40 mb-1">{t.joint}</h4>
                  <p className="text-sm">{product.specs.joint}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#2D241E]/40 mb-1">{t.weight}</h4>
                  <p className="text-sm">{product.specs.weight}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#2D241E]/40 mb-1">{t.material}</h4>
                  <p className="text-sm">{product.specs.material[lang]}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#2D241E]/40 mb-3">{t.maintenance_guide}</h3>
                <p className="text-[#2D241E]/60 text-xs leading-relaxed italic">
                  {product.maintenance[lang]}
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-4">
                <button
                  onClick={handleAddToCart}
                  className="w-full bg-[#2D241E] text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-black transition-colors"
                >
                  {t.add_to_bag}
                </button>
                <button
                  onClick={handleLike}
                  className={`w-full py-4 rounded-full font-bold uppercase text-xs tracking-widest border border-[#2D241E]/10 transition-all flex items-center justify-center gap-2 ${isLiked ? 'bg-red-50 border-red-200 text-red-500' : 'bg-transparent text-[#2D241E] hover:bg-[#F1EDE9]'}`}
                >
                  <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                  {t.add_to_collection}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// --- 购物车侧边栏 ---
const CartSidebar: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}> = ({ isOpen, onClose, lang, items, onUpdateQuantity, onRemove, onCheckout }) => {
  const t = translations[lang];
  const { playClick } = useSoundEffects();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-[#2D241E]/20 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            <div className="p-8 flex items-center justify-between border-b border-[#2D241E]/5">
              <h2 className="text-xl serif font-bold tracking-tight uppercase">{t.nav_cart}</h2>
              <button onClick={onClose} className="p-2 hover:bg-[#F8F5F2] rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <ShoppingBag size={48} className="mb-4" strokeWidth={1} />
                  <p className="text-sm font-bold uppercase tracking-widest">{t.cart_empty}</p>
                </div>
              ) : (
                items.map(item => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-24 h-24 bg-[#F1EDE9] rounded-lg overflow-hidden flex-shrink-0">
                      <ProductImage src={item.image} alt={item.name[lang]} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-bold text-sm tracking-tight">{item.name[lang]}</h3>
                          <p className="text-[10px] text-[#2D241E]/50 uppercase">{item.id}</p>
                        </div>
                        <p className="text-xs font-bold text-[#C5A47E]">${(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-[#2D241E]/5 rounded-full px-2 py-1">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 hover:text-[#C5A47E]"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-3 text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 hover:text-[#C5A47E]"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          onClick={() => onRemove(item.id)}
                          className="text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-8 bg-[#F8F5F2] border-t border-[#2D241E]/5">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D241E]/40">{t.total}</span>
                  <span className="text-2xl serif font-bold">${total.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => { playClick(); onCheckout(); }}
                  className="w-full bg-[#2D241E] text-white py-5 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-black transition-all transform hover:scale-[1.02]"
                >
                  {t.checkout}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- 结账页面 ---
const CheckoutPage: React.FC<{
  lang: Language;
  items: CartItem[];
  onBack: () => void;
  onComplete: (order: Order) => void;
}> = ({ lang, items, onBack, onComplete }) => {
  const t = translations[lang];
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping');
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });
  const { playClick, playOrderSuccess } = useSoundEffects();

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 25;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  const handleShippingChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentChange = (field: keyof PaymentInfo, value: string) => {
    if (field === 'cardNumber') {
      value = formatCardNumber(value.replace(/\D/g, '').slice(0, 16));
    } else if (field === 'expiryDate') {
      value = formatExpiryDate(value.replace(/\D/g, '').slice(0, 4));
    } else if (field === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 4);
    }
    setPaymentInfo(prev => ({ ...prev, [field]: value }));
  };

  const handlePlaceOrder = () => {
    playOrderSuccess();
    const order: Order = {
      id: Math.random().toString(36).substring(2, 15),
      orderNumber: generateOrderNumber(),
      createdAt: new Date(),
      items,
      shippingAddress,
      subtotal,
      shipping,
      tax,
      total,
      status: 'processing',
      trackingNumber: generateTrackingNumber(),
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      trackingHistory: [{
        status: 'processing',
        timestamp: new Date(),
        location: 'Warehouse',
        description: {
          en: 'Order is being prepared',
          zh: '订单正在准备中'
        }
      }]
    };
    onComplete(order);
  };

  const cardType = getCardType(paymentInfo.cardNumber);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-24 pb-12 px-4 md:px-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* 返回按钮 */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium text-[#2D241E]/60 hover:text-[#2D241E] mb-8 transition-colors"
        >
          <ArrowLeft size={18} />
          {t.back_to_cart}
        </button>

        {/* 步骤指示器 */}
        <div className="step-indicator mb-12">
          <div className={`step ${step === 'shipping' ? 'active' : ''} ${step === 'payment' ? 'completed' : ''}`}>
            <div className="step-number">
              {step === 'payment' ? <Check size={16} /> : '1'}
            </div>
            <span className="step-label">{t.shipping_info}</span>
          </div>
          <div className="step-line" />
          <div className={`step ${step === 'payment' ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <span className="step-label">{t.payment_info}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 表单区域 */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 'shipping' && (
                <motion.div
                  key="shipping"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="checkout-form"
                >
                  <h2 className="text-2xl serif mb-8">{t.shipping_info}</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t.first_name}
                      value={shippingAddress.firstName}
                      onChange={(e) => handleShippingChange('firstName', e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder={t.last_name}
                      value={shippingAddress.lastName}
                      onChange={(e) => handleShippingChange('lastName', e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <input
                    type="email"
                    placeholder={t.email}
                    value={shippingAddress.email}
                    onChange={(e) => handleShippingChange('email', e.target.value)}
                    className="form-input"
                  />
                  <input
                    type="tel"
                    placeholder={t.phone}
                    value={shippingAddress.phone}
                    onChange={(e) => handleShippingChange('phone', e.target.value)}
                    className="form-input"
                  />
                  <input
                    type="text"
                    placeholder={t.address}
                    value={shippingAddress.address}
                    onChange={(e) => handleShippingChange('address', e.target.value)}
                    className="form-input"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t.city}
                      value={shippingAddress.city}
                      onChange={(e) => handleShippingChange('city', e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder={t.state}
                      value={shippingAddress.state}
                      onChange={(e) => handleShippingChange('state', e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t.zip_code}
                      value={shippingAddress.zipCode}
                      onChange={(e) => handleShippingChange('zipCode', e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder={t.country}
                      value={shippingAddress.country}
                      onChange={(e) => handleShippingChange('country', e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <button
                    onClick={() => { playClick(); setStep('payment'); }}
                    className="w-full bg-[#2D241E] text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-black transition-colors mt-6 flex items-center justify-center gap-2"
                  >
                    {t.continue_to_payment}
                    <ChevronRight size={16} />
                  </button>
                </motion.div>
              )}

              {step === 'payment' && (
                <motion.div
                  key="payment"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="checkout-form"
                >
                  <h2 className="text-2xl serif mb-8">{t.payment_info}</h2>

                  {/* 信用卡预览 */}
                  <div className={`credit-card-preview ${cardType}`}>
                    <div className="card-chip" />
                    <div className="card-number">
                      {paymentInfo.cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="card-bottom">
                      <div className="card-holder">
                        {paymentInfo.cardHolder || 'CARDHOLDER NAME'}
                      </div>
                      <div className="card-expiry">
                        {paymentInfo.expiryDate || 'MM/YY'}
                      </div>
                    </div>
                    <div className="card-type">
                      {cardType === 'visa' && 'VISA'}
                      {cardType === 'mastercard' && 'MC'}
                      {cardType === 'amex' && 'AMEX'}
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder={t.card_number}
                    value={paymentInfo.cardNumber}
                    onChange={(e) => handlePaymentChange('cardNumber', e.target.value)}
                    className="form-input"
                    maxLength={19}
                  />
                  <input
                    type="text"
                    placeholder={t.card_holder}
                    value={paymentInfo.cardHolder}
                    onChange={(e) => handlePaymentChange('cardHolder', e.target.value.toUpperCase())}
                    className="form-input"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t.expiry_date}
                      value={paymentInfo.expiryDate}
                      onChange={(e) => handlePaymentChange('expiryDate', e.target.value)}
                      className="form-input"
                      maxLength={5}
                    />
                    <input
                      type="text"
                      placeholder={t.cvv}
                      value={paymentInfo.cvv}
                      onChange={(e) => handlePaymentChange('cvv', e.target.value)}
                      className="form-input"
                      maxLength={4}
                    />
                  </div>

                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={() => { playClick(); setStep('shipping'); }}
                      className="flex-1 border border-[#2D241E]/20 text-[#2D241E] py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-[#F1EDE9] transition-colors flex items-center justify-center gap-2"
                    >
                      <ArrowLeft size={16} />
                      {t.back_to_shipping}
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      className="flex-1 bg-[#C5A47E] text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-[#B8956F] transition-colors"
                    >
                      {t.place_order}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 订单摘要 */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-28">
              <h3 className="text-lg serif mb-6">{t.order_summary}</h3>
              <div className="space-y-4 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 bg-[#F1EDE9] rounded overflow-hidden">
                      <ProductImage src={item.image} alt={item.name[lang]} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name[lang]}</p>
                      <p className="text-xs text-[#2D241E]/50">x{item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold">${(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#2D241E]/10 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#2D241E]/60">{t.subtotal}</span>
                  <span>${subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#2D241E]/60">{t.shipping}</span>
                  <span>{shipping === 0 ? t.free_shipping : `$${shipping}`}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#2D241E]/60">{t.tax}</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-[#2D241E]/10 mt-2">
                  <span>{t.total}</span>
                  <span className="text-[#C5A47E]">${total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// --- 订单成功页面 ---
const OrderSuccessPage: React.FC<{
  lang: Language;
  order: Order;
  onContinue: () => void;
  onTrackOrder: () => void;
}> = ({ lang, order, onContinue, onTrackOrder }) => {
  const t = translations[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { playClick } = useSoundEffects();

  useEffect(() => {
    if (canvasRef.current) {
      triggerConfetti(canvasRef.current);
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pt-24 pb-12 px-4 flex items-center justify-center relative"
    >
      <canvas
        ref={canvasRef}
        className="confetti-canvas"
        width={window.innerWidth}
        height={window.innerHeight}
      />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="glass-card p-12 text-center max-w-lg w-full relative z-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Check size={40} className="text-green-600" />
        </motion.div>

        <h1 className="text-3xl serif mb-2">{t.order_success}</h1>
        <p className="text-[#2D241E]/60 mb-8">{t.order_success_subtitle}</p>

        <div className="bg-[#F8F5F2] rounded-lg p-6 mb-8 text-left space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-[#2D241E]/60">{t.order_number}</span>
            <span className="text-sm font-bold font-mono">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-[#2D241E]/60">{t.tracking_number}</span>
            <span className="text-sm font-bold font-mono">{order.trackingNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-[#2D241E]/60">{t.estimated_delivery}</span>
            <span className="text-sm font-bold">{formatDate(order.estimatedDelivery, lang)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#2D241E]/10">
            <span className="text-sm font-medium">{t.total}</span>
            <span className="text-lg font-bold text-[#C5A47E]">${order.total.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => { playClick(); onTrackOrder(); }}
            className="w-full bg-[#2D241E] text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-black transition-colors flex items-center justify-center gap-2"
          >
            <Package size={16} />
            {t.track_order}
          </button>
          <button
            onClick={() => { playClick(); onContinue(); }}
            className="w-full border border-[#2D241E]/20 text-[#2D241E] py-4 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-[#F1EDE9] transition-colors"
          >
            {t.continue_shopping}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- 订单追踪页面 ---
const OrderTrackingPage: React.FC<{
  lang: Language;
  orders: Order[];
  onBack: () => void;
  onGenerateMock: () => void;
}> = ({ lang, orders, onBack, onGenerateMock }) => {
  const t = translations[lang];
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(orders[0] || null);
  const { playClick } = useSoundEffects();

  const statusLabels: Record<string, { en: string; zh: string }> = {
    processing: { en: 'Processing', zh: '处理中' },
    shipped: { en: 'Shipped', zh: '已发货' },
    in_transit: { en: 'In Transit', zh: '运输中' },
    out_for_delivery: { en: 'Out for Delivery', zh: '派送中' },
    delivered: { en: 'Delivered', zh: '已签收' }
  };

  const statusOrder = ['processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pt-24 pb-12 px-4 md:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium text-[#2D241E]/60 hover:text-[#2D241E] transition-colors"
          >
            <ArrowLeft size={18} />
            {t.back}
          </button>
          <button
            onClick={() => { playClick(); onGenerateMock(); }}
            className="flex items-center gap-2 px-4 py-2 bg-[#C5A47E] text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#B8956F] transition-colors"
          >
            <RefreshCw size={14} />
            {t.generate_mock_orders}
          </button>
        </div>

        <h1 className="text-3xl serif mb-8">{t.order_tracking}</h1>

        {orders.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Package size={64} className="mx-auto mb-4 text-[#2D241E]/20" />
            <p className="text-[#2D241E]/60">{t.no_orders}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 订单列表 */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#2D241E]/40 mb-4">
                {t.view_all_orders}
              </h3>
              {orders.map(order => (
                <motion.div
                  key={order.id}
                  onClick={() => { playClick(); setSelectedOrder(order); }}
                  className={`order-card ${selectedOrder?.id === order.id ? 'active' : ''}`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-sm font-bold">{order.orderNumber}</span>
                    <span className={`status-badge ${order.status}`}>
                      {statusLabels[order.status][lang]}
                    </span>
                  </div>
                  <div className="text-xs text-[#2D241E]/50">
                    {formatDate(order.createdAt, lang)}
                  </div>
                  <div className="text-sm font-bold text-[#C5A47E] mt-2">
                    ${order.total.toLocaleString()}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 订单详情 */}
            {selectedOrder && (
              <div className="lg:col-span-2">
                <div className="glass-card p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-xl serif mb-1">{t.order_details}</h2>
                      <p className="text-sm font-mono text-[#2D241E]/60">{selectedOrder.orderNumber}</p>
                    </div>
                    <span className={`status-badge ${selectedOrder.status}`}>
                      {statusLabels[selectedOrder.status][lang]}
                    </span>
                  </div>

                  {/* 状态进度条 */}
                  <div className="status-progress mb-8">
                    {statusOrder.map((status, index) => {
                      const currentIndex = statusOrder.indexOf(selectedOrder.status);
                      const isCompleted = index <= currentIndex;
                      const isCurrent = index === currentIndex;

                      return (
                        <React.Fragment key={status}>
                          <div className={`status-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                            <div className="status-icon">
                              {isCompleted ? <Check size={16} /> : (index + 1)}
                            </div>
                            <span className="status-label">{statusLabels[status][lang]}</span>
                          </div>
                          {index < statusOrder.length - 1 && (
                            <div className={`status-connector ${index < currentIndex ? 'completed' : ''}`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* 物流追踪 */}
                  <div className="mb-8">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#2D241E]/40 mb-4 flex items-center gap-2">
                      <Truck size={16} />
                      {t.tracking_number}: {selectedOrder.trackingNumber}
                    </h3>
                    <div className="tracking-timeline">
                      {selectedOrder.trackingHistory.map((event, index) => (
                        <div key={index} className="tracking-event">
                          <div className="tracking-dot" />
                          <div className="tracking-content">
                            <div className="flex justify-between items-start">
                              <span className="font-medium">{event.description[lang]}</span>
                              <span className="text-xs text-[#2D241E]/50">
                                {formatDateTime(event.timestamp, lang)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-[#2D241E]/50 mt-1">
                              <MapPin size={12} />
                              {event.location}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 商品列表 */}
                  <div className="mb-8">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#2D241E]/40 mb-4">
                      {t.items_in_order} ({selectedOrder.items.length})
                    </h3>
                    <div className="space-y-3">
                      {selectedOrder.items.map(item => (
                        <div key={item.id} className="flex gap-4 p-3 bg-[#F8F5F2] rounded-lg">
                          <div className="w-16 h-16 bg-[#F1EDE9] rounded overflow-hidden">
                            <ProductImage src={item.image} alt={item.name[lang]} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{item.name[lang]}</p>
                            <p className="text-xs text-[#2D241E]/50">x{item.quantity}</p>
                          </div>
                          <p className="font-bold">${(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 配送地址 */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#2D241E]/40 mb-4 flex items-center gap-2">
                      <MapPin size={16} />
                      {t.shipping_address}
                    </h3>
                    <div className="p-4 bg-[#F8F5F2] rounded-lg text-sm">
                      <p className="font-medium">{selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}</p>
                      <p className="text-[#2D241E]/60">{selectedOrder.shippingAddress.address}</p>
                      <p className="text-[#2D241E]/60">
                        {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}
                      </p>
                      <p className="text-[#2D241E]/60">{selectedOrder.shippingAddress.country}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// --- 主应用 ---
export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const {
    playAddFavorite,
    playRemoveFavorite,
    playAddToCart,
    playRemoveFromCart,
    playOrderSuccess,
    playClick
  } = useSoundEffects();

  // 从 localStorage 恢复数据
  useEffect(() => {
    const savedFavs = localStorage.getItem('favs');
    if (savedFavs) setFavorites(new Set(JSON.parse(savedFavs)));

    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      const parsed = JSON.parse(savedOrders);
      // 恢复Date对象
      const restored = parsed.map((o: any) => ({
        ...o,
        createdAt: new Date(o.createdAt),
        estimatedDelivery: new Date(o.estimatedDelivery),
        trackingHistory: o.trackingHistory.map((h: any) => ({
          ...h,
          timestamp: new Date(h.timestamp)
        }))
      }));
      setOrders(restored);
    }
  }, []);

  // 保存购物车到 localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // 保存订单到 localStorage
  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const t = translations[lang];

  const handleAddToCart = useCallback((product: Product) => {
    playAddToCart();
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, [playAddToCart]);

  const updateCartQuantity = useCallback((id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    playRemoveFromCart();
    setCart(prev => prev.filter(i => i.id !== id));
  }, [playRemoveFromCart]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        playRemoveFavorite();
        next.delete(id);
      } else {
        playAddFavorite();
        next.add(id);
      }
      localStorage.setItem('favs', JSON.stringify(Array.from(next)));
      return next;
    });
  }, [playAddFavorite, playRemoveFavorite]);

  const handleCheckout = useCallback(() => {
    setIsCartOpen(false);
    setCurrentPage('checkout');
  }, []);

  const handleOrderComplete = useCallback((order: Order) => {
    setOrders(prev => [order, ...prev]);
    setLastOrder(order);
    setCart([]);
    setCurrentPage('order-success');
  }, []);

  const handleGenerateMockOrder = useCallback(() => {
    const mockOrder = generateMockOrder();
    setOrders(prev => [mockOrder, ...prev]);
  }, []);

  // 渲染主页内容
  const renderHomePage = () => (
    <>
      <main className="pt-20 relative z-10">
        {/* Hero Section */}
        <section className="relative h-[80vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="z-10"
          >
            <h2 className="text-6xl md:text-8xl lg:text-[120px] serif leading-none mb-6">
              {t.hero_title.split(' ').map((word, i) => (
                <span key={i} className="block md:inline">{word}{' '}</span>
              ))}
            </h2>
            <p className="text-sm md:text-base font-medium tracking-[0.2em] uppercase opacity-50 max-w-xl mx-auto">
              {t.hero_subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.05 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <h1 className="text-[40vw] font-bold serif select-none">ARTISAN</h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 cursor-pointer"
            onClick={() => window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'smooth' })}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Scroll</span>
            <div className="w-[1px] h-12 bg-[#2D241E] animate-pulse" />
          </motion.div>
        </section>

        {/* Gallery Grid */}
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {PRODUCTS.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: (idx % 3) * 0.1 }}
                onClick={() => setSelectedProduct(product)}
                className={`group cursor-pointer card-3d-container ${
                  (idx + 1) % 4 === 0 ? 'md:col-span-2' : ''
                }`}
              >
                <motion.div
                  className="card-3d relative aspect-[4/5] overflow-hidden bg-[#F1EDE9] rounded-sm product-card-glow prism-effect"
                  whileHover={{
                    y: -10,
                    rotateY: 3,
                    rotateX: -3,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 1.2, ease: [0.33, 1, 0.68, 1] }}
                    className="w-full h-full"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name[lang]}
                      className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-1000"
                    />
                  </motion.div>

                  {/* 叠加层 */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-700" />

                  {/* 产品编号和主题标签 */}
                  <div className="absolute top-6 left-6 flex flex-col gap-2">
                    <span className="bg-[#F8F5F2] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                      {product.id}
                    </span>
                    <span className={`badge-theme ${product.theme}`}>
                      {product.theme}
                    </span>
                  </div>

                  {/* 收藏按钮 */}
                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(product.id);
                      }}
                      className="p-3 bg-white rounded-full shadow-lg text-[#2D241E] hover:text-[#C5A47E] transform hover:scale-110 transition-all"
                     >
                        <Heart size={20} fill={favorites.has(product.id) ? 'currentColor' : 'none'} className={favorites.has(product.id) ? 'text-red-500' : ''} />
                     </button>
                  </div>

                  {/* 底部产品信息 */}
                  <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                      <h3 className="text-xl serif text-white drop-shadow-md mb-1">{product.name[lang]}</h3>
                      <p className="text-sm font-medium text-white/80 tracking-widest uppercase">${product.price.toLocaleString()}</p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100">
                       <button className="bg-white/90 backdrop-blur-sm text-[#2D241E] px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl btn-glass">
                          {t.explore}
                       </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white border-t border-[#2D241E]/5 pt-24 pb-12 px-6 md:px-12">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-24">
            <div className="md:col-span-2">
              <h1 className="text-4xl serif uppercase mb-8">Artisan</h1>
              <p className="text-[#2D241E]/60 text-sm max-w-md leading-relaxed">
                {lang === 'en'
                  ? 'Defining the intersection of functional sculpture and ancient craftsmanship. Handcrafted glass art for the discerning collector.'
                  : '定义功能雕塑与古老工艺的交汇点。为挑剔的收藏家手工打造的玻璃艺术品。'
                }
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-6">{lang === 'en' ? 'Navigation' : '导航'}</h4>
              <ul className="space-y-4 text-sm font-medium opacity-60">
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Shop All' : '全部商品'}</a></li>
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Limited Editions' : '限量版'}</a></li>
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Craftsmanship' : '工艺介绍'}</a></li>
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Care Guide' : '保养指南'}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-6">{lang === 'en' ? 'Contact' : '联系我们'}</h4>
              <ul className="space-y-4 text-sm font-medium opacity-60">
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Concierge' : '客户服务'}</a></li>
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Wholesale' : '批发合作'}</a></li>
                <li><a href="#" className="hover:opacity-100">{lang === 'en' ? 'Press' : '媒体合作'}</a></li>
                <li><a href="#" className="hover:opacity-100">Instagram</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-[1440px] mx-auto pt-8 border-t border-[#2D241E]/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">© 2024 Artisan Glassware. All rights reserved.</p>
            <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest opacity-40">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Accessibility</a>
            </div>
          </div>
        </footer>
      </main>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        lang={lang}
        onAddToCart={handleAddToCart}
        onLike={toggleFavorite}
        isLiked={selectedProduct ? favorites.has(selectedProduct.id) : false}
      />
    </>
  );

  return (
    <div className="min-h-screen bg-[#F8F5F2] selection:bg-[#C5A47E] selection:text-white">
      {/* 气泡背景 */}
      <BubbleBackground />

      <Header
        lang={lang}
        setLang={setLang}
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        favCount={favorites.size}
        onCartClick={() => setIsCartOpen(true)}
      />

      <AnimatePresence mode="wait">
        {currentPage === 'home' && renderHomePage()}

        {currentPage === 'checkout' && (
          <CheckoutPage
            key="checkout"
            lang={lang}
            items={cart}
            onBack={() => setCurrentPage('home')}
            onComplete={handleOrderComplete}
          />
        )}

        {currentPage === 'order-success' && lastOrder && (
          <OrderSuccessPage
            key="order-success"
            lang={lang}
            order={lastOrder}
            onContinue={() => setCurrentPage('home')}
            onTrackOrder={() => setCurrentPage('order-tracking')}
          />
        )}

        {currentPage === 'order-tracking' && (
          <OrderTrackingPage
            key="order-tracking"
            lang={lang}
            orders={orders}
            onBack={() => setCurrentPage('home')}
            onGenerateMock={handleGenerateMockOrder}
          />
        )}
      </AnimatePresence>

      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        lang={lang}
        items={cart}
        onUpdateQuantity={updateCartQuantity}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
