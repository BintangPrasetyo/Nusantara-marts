import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, ShoppingCart, User, Menu, X, Star, ChevronRight, 
  MapPin, Clock, ShieldCheck, TrendingUp, Zap, Award, 
  Heart, Eye, UploadCloud, LogOut, Package, Image as ImageIcon, Video,
  Bot, Sparkles, Send, Loader2, Edit, Trash2, Plus, MessageSquare, 
  BookOpen, HelpCircle, Bell, DollarSign, Users, ShoppingBag, 
  LayoutDashboard, Settings, Phone, CheckCircle, Info, Filter, ArrowUpDown
} from 'lucide-react';

const apiKey = ""; // Disuplai otomatis oleh runtime Canvas

// --- GEMINI API INTEGRATION HELPER ---
const generateGeminiContent = async (prompt, systemInstruction = "Anda adalah asisten AI.") => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  const delay = (ms) => new Promise(res => setTimeout(res, ms));
  const retries = [1000, 2000, 4000];

  for (let i = 0; i < retries.length; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak ada respons dari AI.";
    } catch (error) {
      if (i === retries.length - 1) {
        console.error("Gemini API failed after all retries:", error);
        return "Layanan AI sedang sibuk. Silakan coba kembali nanti.";
      }
      await delay(retries[i]);
    }
  }
};

// --- INITIAL SYSTEM DATA SEEDING ---
const initialCategories = [
  {
    name: "Sayuran",
    subcategories: ["Sayuran Hijau", "Umbi-Umbian", "Cabai", "Bawang"]
  },
  {
    name: "Buah-Buahan",
    subcategories: ["Buah Lokal", "Buah Impor", "Buah Organik"]
  },
  {
    name: "Pangan Pokok",
    subcategories: ["Beras", "Jagung", "Kedelai"]
  },
  {
    name: "Bibit",
    subcategories: ["Bibit Sayur", "Bibit Buah", "Bibit Perkebunan"]
  },
  {
    name: "Pupuk",
    subcategories: ["Organik", "Anorganik", "Kompos"]
  },
  {
    name: "Produk UMKM",
    subcategories: ["Makanan", "Minuman", "Olahan Pertanian"]
  }
];

const seedProducts = [
  { id: 1, name: "Sayur Caisim Organik Segar", sellerId: "seller_tani", seller: "Tani Makmur Jaya", price: 15000, originalPrice: 20000, stock: 120, category: "Sayuran", subcategory: "Sayuran Hijau", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=600", isBestseller: true, location: "Bandung", dateAdded: "2026-05-10" },
  { id: 2, name: "Apel Malang Manis Unggul", sellerId: "seller_tani", seller: "Tani Makmur Jaya", price: 32000, originalPrice: null, stock: 95, category: "Buah-Buahan", subcategory: "Buah Lokal", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?auto=format&fit=crop&q=80&w=600", isBestseller: true, location: "Malang", dateAdded: "2026-05-12" },
  { id: 3, name: "Beras Merah Cianjur Sehat 5kg", sellerId: "seller_pangan", seller: "Sinar Pangan Abadi", price: 88000, originalPrice: 95000, stock: 40, category: "Pangan Pokok", subcategory: "Beras", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600", isBestseller: false, location: "Cianjur", dateAdded: "2026-05-14" },
  { id: 4, name: "Bibit Unggul Mangga Arumanis", sellerId: "seller_tani", seller: "Tani Makmur Jaya", price: 45000, originalPrice: null, stock: 250, category: "Bibit", subcategory: "Bibit Buah", image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=600", isBestseller: false, location: "Bogor", dateAdded: "2026-05-15" },
  { id: 5, name: "Pupuk Kompos Kascing Organik", sellerId: "seller_pangan", seller: "Sinar Pangan Abadi", price: 22000, originalPrice: 28000, stock: 300, category: "Pupuk", subcategory: "Organik", image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600", isBestseller: false, location: "Solo", dateAdded: "2026-05-16" },
  { id: 6, name: "Keripik Bayam Gurih Mak Nyus", sellerId: "seller_tani", seller: "Tani Makmur Jaya", price: 12500, originalPrice: 15000, stock: 80, category: "Produk UMKM", subcategory: "Makanan", image: "https://images.unsplash.com/photo-1587049352847-81a56d773c1c?auto=format&fit=crop&q=80&w=600", isBestseller: true, location: "Yogyakarta", dateAdded: "2026-05-17" }
];

const seedSellers = [
  { id: "seller_tani", name: "Tani Makmur Jaya", description: "Pusat hasil kebun organik terbaik langsung dari tangan petani lokal.", location: "Bandung", whatsapp: "081234567890", operasional: "08:00 - 17:00 WIB", logo: "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&q=80&w=200", verified: true },
  { id: "seller_pangan", name: "Sinar Pangan Abadi", description: "Distributor utama beras organik berkualitas tinggi dan pupuk kompos alami.", location: "Cianjur", whatsapp: "089876543210", operasional: "07:30 - 18:00 WIB", logo: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=200", verified: true }
];

const seedFAQ = [
  { id: 1, question: "Apakah pengiriman dilakukan di hari yang sama?", answer: "Ya, khusus pemesanan sayur dan buah organik menggunakan pengiriman kilat akan dikirim langsung hari ini jika pemesanan dilakukan sebelum jam 12:00 siang." },
  { id: 2, question: "Bagaimana cara melakukan verifikasi toko sebagai seller?", answer: "Silakan daftarkan toko Anda melalui laman pendaftaran. Unggah profil toko, lokasi lahan/kebun, dan tunggu proses peninjauan maksimal 24 jam kerja." },
  { id: 3, question: "Apakah pupuk organik di Nusantara Mart bebas bahan kimia berbahaya?", answer: "Seluruh pupuk kategori 'Organik' di marketplace telah tersertifikasi dan diuji oleh tim pengawas mutu pertanian kami." }
];

const seedArticles = [
  { id: 1, title: "Cara Tepat Menanam Sayur Hidroponik di Pekarangan Rumah", content: "Metode bertanam hidroponik menjadi solusi cerdas di daerah perkotaan. Kunci utama adalah sirkulasi nutrisi dan pencahayaan matahari minimal 6 jam sehari...", category: "Tips Budidaya", author: "Dr. Ir. Hermawan", image: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=600", date: "15 Juni 2026" },
  { id: 2, title: "Mengenal Manfaat Pupuk Kascing untuk Kesuburan Tanah", content: "Pupuk kascing (bekas cacing) terbukti meningkatkan porositas tanah dan menyediakan mikroba menguntungkan yang merangsang kekebalan tanaman...", category: "Edukasi Pupuk", author: "Heri Santoso, S.P.", image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=600", date: "18 Juni 2026" }
];

// --- BRAND COMPONENTS ---
const NusantaraLogo = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Modern Basket Body */}
    <path d="M25 45 L35 85 C 35 88 38 90 41 90 H 59 C 62 90 65 88 65 85 L75 45 Z" fill="#2E7D32"/>
    {/* Basket Rim */}
    <path d="M15 45 H85" stroke="#2E7D32" strokeWidth="8" strokeLinecap="round"/>
    {/* Paddy Stalk Curve */}
    <path d="M35 30 Q 50 5 65 30" stroke="#FFC107" strokeWidth="6" strokeLinecap="round" fill="none"/>
    {/* Paddy Seeds */}
    <circle cx="50" cy="18" r="4" fill="#FFC107"/>
    <circle cx="40" cy="24" r="4" fill="#FFC107"/>
    <circle cx="60" cy="24" r="4" fill="#FFC107"/>
    {/* Left Leaf */}
    <path d="M50 45 Q 40 25 20 20 Q 25 40 50 45 Z" fill="#4CAF50"/>
    {/* Right Leaf */}
    <path d="M50 45 Q 60 25 80 20 Q 75 40 50 45 Z" fill="#4CAF50"/>
  </svg>
);

export default function App() {
  // Global Store States
  const [products, setProducts] = useState(seedProducts);
  const [sellers, setSellers] = useState(seedSellers);
  const [reviews, setReviews] = useState([]);
  const [faqs, setFaqs] = useState(seedFAQ);
  const [articles, setArticles] = useState(seedArticles);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);

  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);

  // Navigation & Page State
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [marketplaceFilter, setMarketplaceFilter] = useState({ category: 'Semua', subcategory: 'Semua', search: '', sort: 'newest' });
  const [activeDashboardTab, setActiveDashboardTab] = useState('Overview');
  const [notification, setNotification] = useState(null);

  // AI Floating Bot State
  const [isBotOpen, setIsBotOpen] = useState(false);
  const [botMessages, setBotMessages] = useState([
    { role: 'ai', text: 'Halo! Saya NusantaraBot ✨. Tanyakan apa saja tentang produk hasil bumi, panduan berkebun, atau operasional Nusantara Mart!' }
  ]);
  const [botInput, setBotInput] = useState('');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isBotOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [botMessages, isBotOpen]);

  const triggerNotification = (text, type = 'success') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const navigateTo = (page, params = {}) => {
    window.scrollTo(0, 0);
    setCurrentPage(page);
    if (page === 'productDetail' && params.id) {
      const prod = products.find(p => p.id === params.id);
      setSelectedProduct(prod);
    }
    if (page === 'marketplace' && params.category) {
      setMarketplaceFilter(prev => ({ ...prev, category: params.category, subcategory: 'Semua' }));
    }
  };

  const getProductRating = (productId) => {
    const prodReviews = reviews.filter(r => r.productId === productId);
    if (prodReviews.length === 0) return { average: '0.0', count: 0 };
    const sum = prodReviews.reduce((acc, curr) => acc + curr.rating, 0);
    return {
      average: (sum / prodReviews.length).toFixed(1),
      count: prodReviews.length
    };
  };

  const handleSendBotMessage = async (e) => {
    e.preventDefault();
    if (!botInput.trim()) return;
    const userMsg = botInput.trim();
    setBotInput('');
    setBotMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsBotThinking(true);

    const sysInstruction = "Anda adalah NusantaraBot, asisten AI pintar dari Nusantara Mart. Jawab segala keluhan, pertanyaan tentang berkebun, pertanian, hidroponik, pupuk, harga pangan, dan rincian marketplace dengan ramah, bersemangat, profesional, dan ringkas (maksimal 2-3 paragraf pendek). Gunakan bahasa Indonesia.";
    const answer = await generateGeminiContent(userMsg, sysInstruction);

    setBotMessages(prev => [...prev, { role: 'ai', text: answer }]);
    setIsBotThinking(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    triggerNotification("Anda telah keluar dari akun.", "info");
    navigateTo('home');
  };

  // --- SUB-COMPONENTS: HEADER ---
  const Header = () => (
    <header className="sticky top-0 w-full z-50 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm py-4">
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => navigateTo('home')}>
          <div className="w-10 h-10 transition-transform group-hover:scale-105">
            <NusantaraLogo />
          </div>
          <span className="text-xl font-black tracking-tight text-gray-900">
            Nusantara <span className="text-green-600">Mart</span>
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <button onClick={() => navigateTo('home')} className="font-semibold text-sm text-gray-600 hover:text-green-600 transition-colors">Beranda</button>
          <button onClick={() => navigateTo('marketplace')} className="font-semibold text-sm text-gray-600 hover:text-green-600 transition-colors">Marketplace</button>
          <button onClick={() => navigateTo('articles')} className="font-semibold text-sm text-gray-600 hover:text-green-600 transition-colors">Artikel Pertanian</button>
          <button onClick={() => navigateTo('faq')} className="font-semibold text-sm text-gray-600 hover:text-green-600 transition-colors">Pusat Bantuan</button>
        </nav>

        {/* Actions / Profile */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigateTo('wishlist')} 
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-50 rounded-xl transition-all relative"
            title="Wishlist Saya"
          >
            <Heart size={20} />
            {wishlist.length > 0 && <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full animate-pulse">{wishlist.length}</span>}
          </button>

          <button 
            onClick={() => navigateTo('cart')} 
            className="p-2 text-gray-400 hover:text-green-500 hover:bg-gray-50 rounded-xl transition-all relative"
            title="Keranjang Belanja"
          >
            <ShoppingCart size={20} />
            {cart.length > 0 && <span className="absolute top-0 right-0 w-4 h-4 bg-green-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full">{cart.length}</span>}
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3 ml-2">
              {currentUser.role === 'Seller' && (
                <button 
                  onClick={() => { navigateTo('seller-dashboard'); setActiveDashboardTab('Overview'); }}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-xl hover:bg-green-100 transition-all border border-green-200"
                >
                  <LayoutDashboard size={14} /> Kelola Toko
                </button>
              )}
              {currentUser.role === 'Admin' && (
                <button 
                  onClick={() => { navigateTo('admin-dashboard'); setActiveDashboardTab('Overview'); }}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-700 transition-all shadow-md"
                >
                  <ShieldCheck size={14} /> Panel Admin
                </button>
              )}
              <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
              <div className="flex items-center gap-3 group relative cursor-pointer" onClick={() => {}}>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-bold text-gray-800 line-clamp-1">{currentUser.name}</p>
                  <p className="text-[10px] text-green-600 font-bold">{currentUser.role}</p>
                </div>
                
                {/* Minimalist Hover Menu */}
                <div className="absolute top-full mt-2 right-0 w-48 bg-white border border-gray-100 shadow-xl rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col p-2">
                  <button onClick={handleLogout} className="text-left px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-2">
                    <LogOut size={14} /> Keluar Akun
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center ml-2">
              <button onClick={() => navigateTo('auth')} className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl shadow-md shadow-green-500/20 transition-all">
                Masuk / Daftar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );

  // --- VIEW: HOME PAGE ---
  const HomePage = () => {
    const recommended = products.slice(0, 4);
    const latest = [...products].reverse().slice(0, 4);

    return (
      <div className="animate-fade-in pb-16">
        {/* Real Agriculture Hero Section */}
        <section className="relative bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 text-white overflow-hidden py-24 px-4 min-h-[500px] flex items-center">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1559884743-74a57598c6c7?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center mix-blend-overlay opacity-30"></div>
          <div className="absolute top-10 right-10 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-float"></div>
          
          <div className="container mx-auto max-w-6xl relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 py-1.5 px-4 rounded-full bg-green-500/20 border border-green-500/30 text-green-300 text-xs font-bold mb-6 backdrop-blur-sm">
                <Sparkles size={12} className="animate-pulse" /> Terpercaya oleh Ribuan Petani Indonesia
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-6 text-white">
                Marketplace Hasil <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-green-300">Pertanian Nusantara</span>
              </h1>
              <p className="text-green-50 text-sm md:text-base mb-8 leading-relaxed max-w-lg font-medium">
                Hubungkan Petani, UMKM, dan Pembeli Dalam Satu Platform Digital. Dapatkan kesegaran langsung dari ladang dengan harga terbaik.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <button 
                  onClick={() => navigateTo('marketplace')} 
                  className="px-8 py-3.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-500/25 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                  Mulai Belanja <ChevronRight size={18} />
                </button>
                {!currentUser && (
                  <button 
                    onClick={() => navigateTo('auth')} 
                    className="px-8 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-2xl backdrop-blur-sm transition-all"
                  >
                    Daftar Sebagai Petani
                  </button>
                )}
              </div>
            </div>
            
            <div className="hidden md:block relative">
              <div className="relative z-10 w-full h-[400px] rounded-[2rem] overflow-hidden shadow-2xl border border-white/10">
                <img src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1200" alt="Sawah dan Petani Indonesia" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-green-950/90 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center justify-between text-left">
                  <div>
                    <p className="text-xs font-semibold text-green-300">Panen Langsung</p>"https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1200"
                    <p className="text-sm font-bold text-white">100% Produk Higienis & Terverifikasi</p>
                  </div>
                  <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle className="text-green-900" size={20} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kategori Pertanian Populer */}
        <section className="py-16 container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-gray-900">Kategori Pertanian Populer</h2>
            <p className="text-gray-500 mt-2 text-sm font-medium">Jelajahi berbagai kebutuhan agribisnis terlengkap</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {initialCategories.map((cat, idx) => (
              <div 
                key={idx} 
                onClick={() => navigateTo('marketplace', { category: cat.name })}
                className="group bg-white hover:bg-green-50 rounded-3xl p-5 border border-gray-100 hover:border-green-200 transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center"
              >
                <div className="w-14 h-14 mx-auto bg-green-50 group-hover:bg-green-500 text-green-600 group-hover:text-white rounded-2xl flex items-center justify-center transition-all duration-300 mb-4">
                  <Package size={24} />
                </div>
                <h3 className="font-bold text-gray-800 text-sm group-hover:text-green-700 transition-colors">{cat.name}</h3>
              </div>
            ))}
          </div>
        </section>

        {/* Produk Rekomendasi */}
        <section className="py-12 bg-gray-50/50">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                  <Award className="text-green-500" size={26} /> Produk Rekomendasi
                </h2>
                <p className="text-gray-500 text-xs mt-1 font-medium">Pilihan hasil bumi kualitas terbaik dari kurasi kami</p>
              </div>
              <button 
                onClick={() => navigateTo('marketplace')} 
                className="text-green-600 text-sm font-bold hover:text-green-700 flex items-center gap-1 bg-green-50 px-4 py-2 rounded-xl transition-colors"
              >
                Lihat Semua
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommended.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Petani dan Seller Terverifikasi */}
        <section className="py-16 container mx-auto px-4 max-w-6xl">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                <ShieldCheck className="text-blue-500" size={26} /> Petani dan Seller Terverifikasi
              </h2>
              <p className="text-gray-500 text-xs mt-1 font-medium">Kemitraan resmi dengan gapoktan dan petani lokal tepercaya</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sellers.map(seller => (
              <div 
                key={seller.id} 
                className="bg-white p-6 rounded-3xl border border-gray-150 flex flex-col sm:flex-row gap-5 items-start sm:items-center shadow-sm hover:shadow-lg transition-all"
              >
                <img src={seller.logo} alt={seller.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-green-50" />
                <div className="flex-grow">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-800">{seller.name}</h3>
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border border-blue-100">
                      <CheckCircle size={10} /> Verified
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">{seller.description}</p>
                  <p className="text-[11px] font-semibold text-green-600 mt-3 flex items-center gap-1.5 bg-green-50 w-fit px-2 py-1 rounded-md">
                    <MapPin size={12} /> {seller.location} • <Clock size={12} /> {seller.operasional}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Produk Pertanian Terbaru */}
        <section className="py-12 bg-gray-50/50">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                  <TrendingUp className="text-yellow-500" size={26} /> Produk Pertanian Terbaru
                </h2>
                <p className="text-gray-500 text-xs mt-1 font-medium">Hasil panen terbaru yang baru saja diperbarui ke pasar</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latest.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Mini Article Preview / CTA */}
        <section className="py-16 container mx-auto px-4 max-w-4xl text-center">
          <BookOpen className="mx-auto text-green-500 mb-4" size={40} />
          <h2 className="text-2xl font-black text-gray-900 mb-3">Tingkatkan Pengetahuan Agribisnis Anda</h2>
          <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto leading-relaxed">Pelajari teknik budidaya modern, manajemen pupuk organik, dan tren pasar agrikultur melalui pusat edukasi kami.</p>
          <button 
            onClick={() => navigateTo('articles')} 
            className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-sm transition-all shadow-md"
          >
            Baca Artikel Pertanian
          </button>
        </section>
      </div>
    );
  };

  // --- SUB-COMPONENTS: PRODUCT CARD ---
  const ProductCard = ({ product }) => {
    const ratingData = getProductRating(product.id);
    const inWishlist = wishlist.includes(product.id);

    const toggleWishlist = (e) => {
      e.stopPropagation();
      if (!currentUser) {
        triggerNotification("Harap masuk untuk mengelola wishlist", "info");
        return;
      }
      if (inWishlist) {
        setWishlist(prev => prev.filter(id => id !== product.id));
        triggerNotification("Dihapus dari wishlist");
      } else {
        setWishlist(prev => [...prev, product.id]);
        triggerNotification("Ditambahkan ke wishlist");
      }
    };

    const addToCart = (e) => {
      e.stopPropagation();
      if (!currentUser) {
        triggerNotification("Harap masuk untuk melakukan transaksi", "info");
        return;
      }
      const existing = cart.find(item => item.product.id === product.id);
      if (existing) {
        setCart(prev => prev.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      } else {
        setCart(prev => [...prev, { product, qty: 1 }]);
      }
      triggerNotification("Berhasil dimasukkan ke keranjang!");
    };

    return (
      <div 
        onClick={() => navigateTo('productDetail', { id: product.id })}
        className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-green-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer relative"
      >
        <button 
          onClick={toggleWishlist}
          className={`absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${inWishlist ? 'bg-red-50 text-red-500 shadow-inner' : 'bg-white/90 backdrop-blur-md text-gray-400 hover:text-red-500 hover:bg-white'}`}
        >
          <Heart size={16} fill={inWishlist ? "currentColor" : "none"} />
        </button>

        <div className="relative h-48 overflow-hidden bg-gray-50">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
            {product.isBestseller && <span className="bg-yellow-400 text-yellow-900 text-[10px] font-black px-2 py-1 rounded-md shadow-sm">Terlaris</span>}
            {product.stock <= 5 && <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">Sisa {product.stock}!</span>}
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <span className="text-[10px] font-bold text-green-600 tracking-wider uppercase mb-1.5">{product.category}</span>
          <h3 className="font-bold text-gray-800 text-sm line-clamp-2 min-h-[40px] mb-2 leading-snug">{product.name}</h3>
          
          <div className="flex items-center gap-1.5 mb-3 text-[11px] text-gray-500 font-medium">
            <MapPin size={12} className="text-gray-400" />
            <span>{product.location}</span>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center text-yellow-400">
              <Star size={14} fill="currentColor" />
              <span className="text-xs font-bold text-gray-700 ml-1">{ratingData.average}</span>
            </div>
            <span className="text-gray-400 text-[10px]">({ratingData.count} terjual)</span>
          </div>

          <div className="mt-auto flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-400 font-medium mb-0.5">Harga</p>
              <p className="text-base font-black text-green-600">Rp {product.price.toLocaleString('id-ID')}</p>
            </div>
            <button 
              onClick={addToCart}
              className="p-2.5 bg-green-50 hover:bg-green-500 text-green-600 hover:text-white rounded-xl transition-colors"
            >
              <ShoppingCart size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW: MARKETPLACE (DEDICATED BROWSER) ---
  const MarketplacePage = () => {
    const activeCategoryData = initialCategories.find(c => c.name === marketplaceFilter.category);

    const filtered = products.filter(product => {
      const matchCategory = marketplaceFilter.category === 'Semua' || product.category === marketplaceFilter.category;
      const matchSubcategory = marketplaceFilter.subcategory === 'Semua' || product.subcategory === marketplaceFilter.subcategory;
      const matchSearch = product.name.toLowerCase().includes(marketplaceFilter.search.toLowerCase()) || 
                          product.category.toLowerCase().includes(marketplaceFilter.search.toLowerCase());
      return matchCategory && matchSubcategory && matchSearch;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (marketplaceFilter.sort === 'price-low') return a.price - b.price;
      if (marketplaceFilter.sort === 'price-high') return b.price - a.price;
      return b.id - a.id;
    });

    return (
      <div className="min-h-screen bg-gray-50 py-10 animate-fade-in">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="bg-white rounded-3xl p-4 md:p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-4 mb-8">
            <div className="relative flex-grow w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                value={marketplaceFilter.search}
                onChange={(e) => setMarketplaceFilter(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Cari sayuran segar, beras organik, bibit, atau alat tani..." 
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-12 pr-4 py-3.5 outline-none focus:ring-2 focus:ring-green-500 focus:bg-white text-sm transition-all"
              />
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-4 py-3.5 rounded-2xl w-full md:w-auto text-sm text-gray-600 font-semibold focus-within:ring-2 focus-within:ring-green-500">
                <ArrowUpDown size={16} className="text-gray-400" />
                <select 
                  value={marketplaceFilter.sort} 
                  onChange={(e) => setMarketplaceFilter(prev => ({ ...prev, sort: e.target.value }))}
                  className="bg-transparent border-0 outline-none cursor-pointer w-full"
                >
                  <option value="newest">Paling Baru</option>
                  <option value="price-low">Harga Termurah</option>
                  <option value="price-high">Harga Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-fit space-y-6 sticky top-28">
              <div>
                <h3 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <Filter size={16} className="text-green-500" /> Kategori Hasil Bumi
                </h3>
                <div className="space-y-1.5">
                  <button 
                    onClick={() => setMarketplaceFilter({ category: 'Semua', subcategory: 'Semua', search: '', sort: 'newest' })}
                    className={`w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${marketplaceFilter.category === 'Semua' ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    Semua Kategori
                  </button>
                  {initialCategories.map((cat, idx) => {
                    const count = products.filter(p => p.category === cat.name).length;
                    return (
                      <button 
                        key={idx}
                        onClick={() => setMarketplaceFilter({ category: cat.name, subcategory: 'Semua', search: '', sort: 'newest' })}
                        className={`w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${marketplaceFilter.category === cat.name ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50'}`}
                      >
                        <span>{cat.name}</span>
                        <span className="text-[10px] bg-white border border-gray-100 shadow-sm text-gray-400 px-2 py-0.5 rounded-md">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeCategoryData && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="font-bold text-gray-900 text-xs mb-3 uppercase tracking-wider text-gray-400">Sub-Kategori</h3>
                  <div className="space-y-1.5">
                    <button 
                      onClick={() => setMarketplaceFilter(prev => ({ ...prev, subcategory: 'Semua' }))}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all ${marketplaceFilter.subcategory === 'Semua' ? 'text-green-600' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      Semua Sub-kategori
                    </button>
                    {activeCategoryData.subcategories.map((sub, idx) => (
                      <button 
                        key={idx}
                        onClick={() => setMarketplaceFilter(prev => ({ ...prev, subcategory: sub }))}
                        className={`w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all ${marketplaceFilter.subcategory === sub ? 'bg-green-50/50 text-green-700 border-l-2 border-green-500 pl-2.5 rounded-l-none' : 'text-gray-500 hover:bg-gray-50'}`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm font-medium text-gray-500">
                  Menampilkan <span className="text-gray-900 font-bold">{sorted.length}</span> produk untuk Anda
                </p>
              </div>

              {sorted.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="text-gray-300" size={32} />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Hasil Tidak Ditemukan</h4>
                  <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">Kami tidak dapat menemukan produk yang sesuai dengan filter Anda. Cobalah mencari dengan kata kunci lain.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {sorted.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW: PRODUCT DETAIL ---
  const ProductDetailPage = () => {
    const [reviewFormOpen, setReviewFormOpen] = useState(false);
    const [ratingVal, setRatingVal] = useState(5);
    const [commentVal, setCommentVal] = useState('');
    const [aiTip, setAiTip] = useState('');
    const [isGeneratingTip, setIsGeneratingTip] = useState(false);

    if (!selectedProduct) return null;

    const productReviews = reviews.filter(r => r.productId === selectedProduct.id);
    const ratingData = getProductRating(selectedProduct.id);

    const handleWriteReview = (e) => {
      e.preventDefault();
      if (!commentVal.trim()) return;

      const newRev = {
        id: Date.now(),
        productId: selectedProduct.id,
        userName: currentUser ? currentUser.name : "Pengguna Terdaftar",
        rating: ratingVal,
        comment: commentVal,
        date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
      };

      setReviews(prev => [newRev, ...prev]);
      setCommentVal('');
      setReviewFormOpen(false);
      triggerNotification("Terima kasih! Ulasan Anda berhasil dipublikasikan.");
    };

    const handleAskAI = async () => {
      setIsGeneratingTip(true);
      const prompt = `Berikan panduan singkat mengenai produk agrikultur ini: ${selectedProduct.name}. Jika berupa makanan/bahan segar, berikan tips penyimpanan & pengolahan. Jika berupa pupuk/bibit, berikan tips penggunaan. Jawab maksimal 3 kalimat padat.`;
      const systemInstruction = "Anda adalah pakar agrikultur & pangan Nusantara Mart.";
      const response = await generateGeminiContent(prompt, systemInstruction);
      setAiTip(response);
      setIsGeneratingTip(false);
    };

    return (
      <div className="min-h-screen bg-gray-50 py-12 animate-fade-in">
        <div className="container mx-auto px-4 max-w-5xl">
          <button onClick={() => navigateTo('marketplace')} className="mb-6 text-sm text-green-600 font-bold hover:underline flex items-center gap-1.5 w-fit">
            <ChevronRight className="rotate-180" size={16} /> Kembali ke Katalog
          </button>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8 mb-10">
            <div className="h-[350px] md:h-[480px] rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 relative">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
              {selectedProduct.isBestseller && (
                <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 text-xs font-black px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1">
                  <TrendingUp size={14} /> Terlaris
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-bold text-green-600 uppercase tracking-wider mb-2 bg-green-50 w-fit px-3 py-1 rounded-md">{selectedProduct.category}</span>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mb-4">{selectedProduct.name}</h1>
              
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <div className="flex items-center text-yellow-400 bg-yellow-50 px-2 py-1 rounded-lg">
                  <Star size={16} fill="currentColor" />
                  <span className="text-sm font-black text-gray-800 ml-1.5">{ratingData.average}</span>
                </div>
                <span className="text-xs font-semibold text-gray-500 underline decoration-dashed cursor-pointer hover:text-gray-800" onClick={() => document.getElementById('review_section').scrollIntoView({behavior: 'smooth'})}>
                  Lihat {ratingData.count} Ulasan
                </span>
                <span className="text-gray-300">•</span>
                <span className="text-xs font-bold text-gray-600 bg-gray-50 px-2 py-1 rounded-lg">Stok: {selectedProduct.stock}</span>
                <span className="text-gray-300">•</span>
                <span className="text-xs font-semibold text-green-700 flex items-center gap-1">
                  <MapPin size={12} /> {selectedProduct.location}
                </span>
              </div>

              <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 mb-6">
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Harga Resmi Petani</p>
                <div className="flex items-baseline gap-3 mt-1.5">
                  <span className="text-3xl font-black text-green-600">Rp {selectedProduct.price.toLocaleString('id-ID')}</span>
                  {selectedProduct.originalPrice && (
                    <span className="text-sm text-gray-400 line-through font-semibold">Rp {selectedProduct.originalPrice.toLocaleString('id-ID')}</span>
                  )}
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-4 mb-6 shadow-sm">
                <img src={selectedProduct.seller.logo || "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&q=80&w=100"} alt="Logo" className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                <div>
                  <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    {selectedProduct.seller} <CheckCircle size={14} className="text-blue-500" />
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">Mitra Petani Terverifikasi Nusantara Mart</p>
                </div>
                <button 
                  onClick={() => triggerNotification("Membuka aplikasi WhatsApp...", "info")}
                  className="ml-auto px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Phone size={14} /> Hubungi
                </button>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-5 border border-green-100 mb-6 relative">
                <h4 className="text-xs font-black text-green-800 flex items-center gap-1.5 mb-2.5">
                  <Bot size={16} className="text-green-600" /> NusantaraBot: Info Pintar Produk
                </h4>
                
                {aiTip ? (
                  <p className="text-xs text-gray-700 leading-relaxed font-medium bg-white/60 p-3 rounded-xl border border-green-100/50">
                    {aiTip}
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 mb-3 font-medium">Pelajari cara menyimpan, mengolah, atau menanam produk ini langsung dari pakar AI kami.</p>
                )}
                
                {!aiTip && (
                  <button 
                    onClick={handleAskAI}
                    disabled={isGeneratingTip}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all w-fit"
                  >
                    {isGeneratingTip ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {isGeneratingTip ? 'Menganalisis produk...' : 'Dapatkan Panduan AI'}
                  </button>
                )}
              </div>

              <div className="mt-auto pt-6 flex gap-4">
                <button 
                  onClick={() => {
                    setCart(prev => [...prev, { product: selectedProduct, qty: 1 }]);
                    triggerNotification("Berhasil ditambahkan ke keranjang belanja!");
                  }}
                  className="flex-grow py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-green-600/20 text-sm"
                >
                  <ShoppingCart size={18} /> Tambah Ke Keranjang
                </button>
              </div>
            </div>
          </div>

          {/* Ulasan & Rating Panel */}
          <div id="review_section" className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-6">
              <div>
                <h3 className="text-xl font-black text-gray-900">Ulasan Pembeli</h3>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex text-yellow-400">
                    {[1,2,3,4,5].map(star => <Star key={star} size={18} fill={star <= Math.round(ratingData.average) ? "currentColor" : "none"} />)}
                  </div>
                  <span className="text-sm font-bold text-gray-700">{ratingData.average} dari 5.0</span>
                  <span className="text-sm text-gray-400">({ratingData.count} ulasan)</span>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  if(!currentUser) {
                    triggerNotification("Harap masuk untuk menulis ulasan", "info");
                    navigateTo('auth');
                    return;
                  }
                  setReviewFormOpen(true);
                }}
                className="px-5 py-2.5 border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white text-xs font-bold rounded-xl transition-all"
              >
                Tulis Ulasan Anda
              </button>
            </div>

            {reviewFormOpen && (
              <div className="mb-8 bg-gray-50 rounded-2xl p-6 border border-gray-100 animate-slide-down">
                <h4 className="font-bold text-gray-900 text-sm mb-4">Bagikan Pengalaman Anda</h4>
                <form onSubmit={handleWriteReview} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-2">Kualitas Produk & Pelayanan</label>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(star => (
                        <button 
                          key={star} 
                          type="button" 
                          onClick={() => setRatingVal(star)}
                          className={`text-3xl transition-transform hover:scale-110 focus:outline-none ${star <= ratingVal ? 'text-yellow-400' : 'text-gray-300'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-2">Ceritakan Lebih Lanjut</label>
                    <textarea 
                      required
                      value={commentVal}
                      onChange={(e) => setCommentVal(e.target.value)}
                      placeholder="Bagaimana kesegaran sayur, kondisi packaging, atau kecepatan pengiriman?"
                      className="w-full bg-white border border-gray-200 rounded-xl p-4 text-sm outline-none focus:ring-2 focus:ring-green-500 min-h-[100px]"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setReviewFormOpen(false)}
                      className="px-5 py-2.5 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 bg-green-600 text-white text-xs font-bold rounded-xl hover:bg-green-700 shadow-md"
                    >
                      Kirim Ulasan
                    </button>
                  </div>
                </form>
              </div>
            )}

            {productReviews.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <MessageSquare size={36} className="mx-auto mb-3 text-gray-300" />
                <h4 className="text-sm font-bold text-gray-700">Belum Ada Ulasan</h4>
                <p className="text-xs mt-1 text-gray-500">Jadilah yang pertama mengulas kesegaran produk ini.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {productReviews.map(rev => (
                  <div key={rev.id} className="p-5 border border-gray-100 rounded-2xl bg-white flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                          {rev.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-900">{rev.userName}</h4>
                          <span className="text-[10px] text-gray-400 font-medium">{rev.date}</span>
                        </div>
                      </div>
                      <div className="flex text-yellow-400 text-sm">
                        {Array.from({ length: rev.rating }).map((_, i) => <span key={i}>★</span>)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW: PRODUCTION AUTHENTICATION PAGE ---
  const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('Buyer'); // Buyer, Seller

    const handleSubmit = (e) => {
      e.preventDefault();
      
      // Simulate backend authentication process
      setTimeout(() => {
        const userObj = {
          id: isLogin ? "user_active" : `user_${Date.now()}`,
          name: isLogin ? email.split('@')[0] : name,
          email: email,
          role: isLogin ? 'Buyer' : role, // Simplify: login assumes standard account, but sets up structure
          sellerId: (!isLogin && role === 'Seller') ? `seller_${Date.now()}` : null
        };
        
        setCurrentUser(userObj);
        triggerNotification(isLogin ? "Berhasil masuk ke akun Anda!" : "Pendaftaran berhasil! Selamat datang di Nusantara Mart.");
        navigateTo('home');
      }, 600);
    };

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center animate-fade-in py-16 px-4">
        <div className="bg-white p-8 md:p-10 rounded-[2rem] border border-gray-100 shadow-xl max-w-md w-full relative overflow-hidden">
          {/* Decorative element */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-green-600"></div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-2xl flex items-center justify-center">
              <NusantaraLogo className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">{isLogin ? 'Masuk ke Akun' : 'Daftar Akun Baru'}</h2>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              {isLogin ? 'Selamat datang kembali di ekosistem pertanian digital Nusantara.' : 'Mulai perjalanan agribisnis Anda bersama ribuan petani lainnya.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Nama Lengkap / Nama Toko</label>
                <input 
                  type="text" 
                  required
                  placeholder="Mis. Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Alamat Email</label>
              <input 
                type="email" 
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Kata Sandi</label>
              <input 
                type="password" 
                required
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Tujuan Bergabung</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('Buyer')}
                    className={`py-2.5 px-3 border rounded-xl text-xs font-bold transition-all ${role === 'Buyer' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Membeli Hasil Tani
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('Seller')}
                    className={`py-2.5 px-3 border rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center ${role === 'Seller' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    Menjual / Petani
                  </button>
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="flex items-start gap-2 pt-2">
                <input type="checkbox" required id="terms" className="mt-1 border-gray-300 rounded text-green-600 focus:ring-green-500" />
                <label htmlFor="terms" className="text-[11px] text-gray-500 leading-relaxed">
                  Saya setuju dengan <a href="#" className="text-green-600 font-bold hover:underline">Syarat Ketentuan</a> dan <a href="#" className="text-green-600 font-bold hover:underline">Kebijakan Privasi</a> Nusantara Mart.
                </label>
              </div>
            )}

            <button 
              type="submit" 
              className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl transition-all shadow-md mt-2"
            >
              {isLogin ? 'Masuk ke Platform' : 'Buat Akun Sekarang'}
            </button>
          </form>

          <div className="text-center pt-6 mt-6 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {isLogin ? 'Belum punya akun?' : 'Sudah terdaftar?'}
              <button 
                onClick={() => setIsLogin(!isLogin)} 
                className="ml-1.5 text-green-600 font-bold hover:underline focus:outline-none"
              >
                {isLogin ? 'Daftar di sini' : 'Masuk sekarang'}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW: SELLER DASHBOARD ---
  const SellerDashboard = () => {
    const [newProductName, setNewProductName] = useState('');
    const [newProductCategory, setNewProductCategory] = useState('Sayuran');
    const [newProductPrice, setNewProductPrice] = useState('');
    const [newProductStock, setNewProductStock] = useState('');
    const [newProductImg, setNewProductImg] = useState('https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=600');
    const [editModeId, setEditModeId] = useState(null);

    // Mock store data for simplicity if brand new seller
    const store = sellers.find(s => s.id === currentUser?.sellerId) || {
      id: currentUser?.sellerId || 'new_seller',
      name: currentUser?.name || 'Toko Pertanian Baru',
      description: 'Isi deskripsi kebun/toko Anda di sini.',
      whatsapp: '08xxxxxxxxxx',
      operasional: '08:00 - 16:00',
      location: 'Indonesia',
      verified: false
    };
    
    const myProducts = products.filter(p => p.sellerId === store.id);

    const [editStoreName, setEditStoreName] = useState(store.name);
    const [editStoreDesc, setEditStoreDesc] = useState(store.description);
    const [editStoreWA, setEditStoreWA] = useState(store.whatsapp);
    const [editStoreOperasional, setEditStoreOperasional] = useState(store.operasional);

    const handleSaveProfile = (e) => {
      e.preventDefault();
      // Logic for saving profile (simulated)
      triggerNotification("Profil toko dan operasional berhasil diperbarui!");
    };

    const handleAddOrEditProduct = (e) => {
      e.preventDefault();
      if (!newProductName.trim() || !newProductPrice || !newProductStock) return;

      if (editModeId) {
        setProducts(prev => prev.map(p => p.id === editModeId ? {
          ...p, name: newProductName, category: newProductCategory, price: parseFloat(newProductPrice), stock: parseInt(newProductStock), image: newProductImg
        } : p));
        triggerNotification("Perubahan pada produk berhasil disimpan!");
        setEditModeId(null);
      } else {
        const newProduct = {
          id: Date.now(),
          name: newProductName,
          sellerId: store.id,
          seller: store.name,
          price: parseFloat(newProductPrice),
          originalPrice: null,
          stock: parseInt(newProductStock),
          category: newProductCategory,
          subcategory: "Lainnya",
          image: newProductImg,
          location: store.location,
          isBestseller: false,
          dateAdded: new Date().toISOString().split('T')[0]
        };
        setProducts(prev => [newProduct, ...prev]);
        triggerNotification("Hasil panen baru berhasil dipublikasikan ke marketplace!");
      }

      setNewProductName(''); setNewProductPrice(''); setNewProductStock('');
    };

    const handleDeleteProduct = (id) => {
      setProducts(prev => prev.filter(p => p.id !== id));
      triggerNotification("Produk ditarik dari pasaran.", "info");
    };

    const triggerEditForm = (prod) => {
      setEditModeId(prod.id);
      setNewProductName(prod.name);
      setNewProductCategory(prod.category);
      setNewProductPrice(prod.price);
      setNewProductStock(prod.stock);
      setNewProductImg(prod.image);
      setActiveDashboardTab('Manajemen Produk');
      window.scrollTo(0, 0);
    };

    return (
      <div className="min-h-screen bg-gray-50 py-10 animate-fade-in">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-gray-200 pb-6">
            <div>
              <h1 className="text-3xl font-black text-gray-900 flex items-center gap-2">
                <LayoutDashboard className="text-green-600" size={32} /> Pusat Pengelolaan Toko
              </h1>
              <p className="text-sm text-gray-500 mt-2 font-medium">Selamat datang, <span className="text-gray-900 font-bold">{store.name}</span>. Kelola etalase dan hasil panen Anda.</p>
            </div>

            <div className="flex gap-2 bg-white p-1 rounded-xl border border-gray-200">
              {['Overview', 'Manajemen Produk', 'Profil Toko'].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveDashboardTab(tab)}
                  className={`px-5 py-2.5 text-xs font-bold rounded-lg transition-all ${activeDashboardTab === tab ? 'bg-green-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeDashboardTab === 'Overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Package size={28} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Produk Aktif</p>
                    <p className="text-2xl font-black text-gray-900">{myProducts.length}</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
                    <ShoppingBag size={28} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Stok Beredar</p>
                    <p className="text-2xl font-black text-gray-900">
                      {myProducts.reduce((acc, curr) => acc + curr.stock, 0)} Pcs
                    </p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center">
                    <TrendingUp size={28} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Estimasi Aset</p>
                    <p className="text-2xl font-black text-gray-900">Rp {(myProducts.reduce((acc, curr) => acc + (curr.price * curr.stock), 0)).toLocaleString('id-ID')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center gap-5">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                  <ShieldCheck className={store.verified ? "text-blue-500" : "text-gray-400"} size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-gray-900 mb-1">
                    Status Toko: {store.verified ? 'Petani Terverifikasi Resmi' : 'Menunggu Verifikasi Administrasi'}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed max-w-3xl">
                    {store.verified 
                      ? "Toko Anda telah mendapatkan lencana terverifikasi. Pembeli lebih percaya dan produk Anda mendapat prioritas di pencarian Nusantara Mart."
                      : "Lengkapi profil kebun dan alamat operasional Anda pada tab 'Profil Toko' agar tim kami dapat memverifikasi kelayakan lapak Anda."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeDashboardTab === 'Manajemen Produk' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm h-fit">
                <h3 className="font-black text-gray-900 text-lg mb-6 border-b border-gray-100 pb-4">
                  {editModeId ? "Edit Rincian Produk" : "Tambah Produk Baru"}
                </h3>
                <form onSubmit={handleAddOrEditProduct} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Nama Produk/Panen</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Mis: Bawang Merah Probolinggo"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Harga Satuan (Rp)</label>
                      <input 
                        type="number" 
                        required
                        placeholder="Harga jual"
                        value={newProductPrice}
                        onChange={(e) => setNewProductPrice(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Stok Fisik</label>
                      <input 
                        type="number" 
                        required
                        placeholder="Kuantitas"
                        value={newProductStock}
                        onChange={(e) => setNewProductStock(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Kategori Utama</label>
                    <select 
                      value={newProductCategory} 
                      onChange={(e) => setNewProductCategory(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
                    >
                      {initialCategories.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">URL Foto Produk</label>
                    <input 
                      type="url" 
                      required
                      placeholder="https://..."
                      value={newProductImg}
                      onChange={(e) => setNewProductImg(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div className="pt-2 flex flex-col gap-2">
                    <button 
                      type="submit" 
                      className={`w-full py-3.5 text-white text-xs font-bold rounded-xl transition-all shadow-md ${editModeId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                      {editModeId ? 'Simpan Pembaruan' : 'Publikasikan ke Etalase'}
                    </button>
                    {editModeId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditModeId(null); setNewProductName(''); setNewProductPrice(''); setNewProductStock(''); }}
                        className="w-full py-3 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-50"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <h3 className="font-black text-gray-900 text-lg border-b border-gray-100 pb-4">Etalase Produk Saya</h3>
                {myProducts.length === 0 ? (
                  <div className="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <Package className="mx-auto text-gray-300 mb-3" size={40} />
                    <p className="text-sm font-bold text-gray-700 mb-1">Belum ada produk</p>
                    <p className="text-xs text-gray-500">Mulai tambahkan hasil panen Anda melalui form di samping.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myProducts.map(prod => (
                      <div key={prod.id} className="flex flex-col gap-3 p-4 border border-gray-100 rounded-2xl hover:border-green-200 hover:shadow-md transition-all bg-white relative group">
                        <div className="flex gap-4">
                          <img src={prod.image} alt={prod.name} className="w-16 h-16 rounded-xl object-cover border border-gray-100" />
                          <div className="flex-grow pt-1">
                            <h4 className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug mb-1">{prod.name}</h4>
                            <p className="text-[10px] text-gray-500 font-semibold bg-gray-50 w-fit px-2 py-0.5 rounded">{prod.category} • Stok: {prod.stock}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-1">
                          <p className="text-sm font-black text-green-600">Rp {prod.price.toLocaleString('id-ID')}</p>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => triggerEditForm(prod)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1"
                            >
                              <Edit size={12} /> Edit
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1"
                            >
                              <Trash2 size={12} /> Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeDashboardTab === 'Profil Toko' && (
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm max-w-2xl mx-auto">
              <h3 className="font-black text-gray-900 text-lg mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                <Settings size={20} className="text-green-600" /> Pengaturan Data Mitra
              </h3>
              
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Nama Usaha / Kelompok Tani</label>
                  <input 
                    type="text" 
                    required
                    value={editStoreName}
                    onChange={(e) => setEditStoreName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Profil Singkat Usaha</label>
                  <textarea 
                    required
                    value={editStoreDesc}
                    onChange={(e) => setEditStoreDesc(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm outline-none focus:ring-2 focus:ring-green-500 min-h-[100px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Nomor WhatsApp Aktif</label>
                    <input 
                      type="text" 
                      required
                      value={editStoreWA}
                      onChange={(e) => setEditStoreWA(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Jam Operasional</label>
                    <input 
                      type="text" 
                      required
                      value={editStoreOperasional}
                      onChange={(e) => setEditStoreOperasional(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit" 
                    className="w-full md:w-auto px-8 py-3.5 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl transition-all shadow-md"
                  >
                    Simpan Profil
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- VIEW: ADMIN PANEL --- (Simplified)
  const AdminDashboard = () => (
    <div className="min-h-screen bg-gray-50 py-16 flex items-center justify-center text-center animate-fade-in px-4">
      <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-xl max-w-lg">
        <ShieldCheck className="mx-auto text-slate-800 mb-4" size={48} />
        <h2 className="text-2xl font-black text-gray-900 mb-2">Panel Administrator Akses Terbatas</h2>
        <p className="text-sm text-gray-500 leading-relaxed">Sistem administrasi pusat sedang dalam pemeliharaan berkala untuk peningkatan infrastruktur database Nusantara Mart. Harap kembali beberapa saat lagi.</p>
        <button onClick={() => navigateTo('home')} className="mt-8 px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold rounded-xl shadow-md transition-all">Kembali ke Beranda</button>
      </div>
    </div>
  );

  // --- VIEW: ARTICLES & FAQ ---
  const ArticlesPage = () => (
    <div className="min-h-screen bg-gray-50 py-16 animate-fade-in">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <BookOpen className="mx-auto text-green-600 mb-4" size={40} />
          <h1 className="text-3xl font-black text-gray-900">Artikel Edukasi Pertanian</h1>
          <p className="text-sm text-gray-500 mt-2">Dapatkan wawasan budidaya modern, manajemen hasil tani, dan panduan pupuk langsung dari para ahlinya.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {articles.map(art => (
            <div key={art.id} className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm flex flex-col hover:shadow-xl transition-all group cursor-pointer">
              <div className="h-56 overflow-hidden">
                <img src={art.image} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div className="p-8 flex flex-col flex-grow">
                <span className="text-[10px] font-black text-green-700 uppercase tracking-widest mb-3 bg-green-50 w-fit px-3 py-1 rounded-md">{art.category}</span>
                <h3 className="font-black text-gray-900 text-xl mb-3 leading-snug group-hover:text-green-700 transition-colors">{art.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-6">{art.content}</p>
                <div className="mt-auto pt-5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-bold">
                  <span className="flex items-center gap-1.5"><User size={14}/> Oleh: {art.author}</span>
                  <span className="flex items-center gap-1.5"><Clock size={14}/> {art.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const FAQPage = () => {
    const [openId, setOpenId] = useState(null);
    return (
      <div className="min-h-screen bg-gray-50 py-16 animate-fade-in">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <HelpCircle className="mx-auto text-green-500 mb-4" size={40} />
            <h1 className="text-3xl font-black text-gray-900">Pusat Bantuan Pelanggan</h1>
            <p className="text-sm text-gray-500 mt-2">Jawaban cepat untuk pertanyaan seputar transaksi, pengiriman, dan kemitraan Nusantara Mart</p>
          </div>

          <div className="space-y-4">
            {faqs.map(faq => (
              <div key={faq.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm transition-all">
                <button 
                  onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                  className="w-full text-left p-6 flex items-center justify-between font-bold text-gray-900 text-sm hover:bg-gray-50 transition-colors focus:outline-none"
                >
                  <span className="pr-4">{faq.question}</span>
                  <span className={`text-green-600 transition-transform ${openId === faq.id ? 'rotate-45' : ''}`}><Plus size={20} /></span>
                </button>
                {openId === faq.id && (
                  <div className="p-6 pt-0 border-t-0 text-sm text-gray-600 leading-relaxed bg-white">
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      {faq.answer}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW: WISHLIST & CART ---
  const WishlistPage = () => {
    const list = products.filter(p => wishlist.includes(p.id));

    return (
      <div className="min-h-screen bg-gray-50 py-16 animate-fade-in">
        <div className="container mx-auto px-4 max-w-6xl">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Produk Disimpan</h1>
          <p className="text-sm text-gray-500 mb-10 font-medium">Daftar produk yang telah Anda tandai untuk dibeli nanti</p>

          {list.length === 0 ? (
            <div className="bg-white p-16 rounded-3xl border border-gray-100 text-center shadow-sm max-w-md mx-auto">
              <Heart className="mx-auto text-gray-200 mb-4" size={48} />
              <h4 className="text-lg font-bold text-gray-900">Belum Ada Produk Tersimpan</h4>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">Jelajahi etalase Nusantara Mart dan tekan ikon hati untuk menyimpan produk incaran Anda.</p>
              <button onClick={() => navigateTo('marketplace')} className="mt-6 px-6 py-3 bg-green-600 text-white font-bold text-sm rounded-xl hover:bg-green-700 transition-all shadow-md">Mulai Eksplorasi</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {list.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const CartPage = () => {
    const total = cart.reduce((acc, curr) => acc + (curr.product.price * curr.qty), 0);

    const handleCheckout = () => {
      if(!currentUser) {
        triggerNotification("Mohon masuk ke akun Anda untuk menyelesaikan pembayaran.", "info");
        navigateTo('auth');
        return;
      }
      setCart([]);
      triggerNotification("Transaksi berhasil diproses! Pesanan Anda telah diteruskan ke mitra petani kami.");
      navigateTo('home');
    };

    return (
      <div className="min-h-screen bg-gray-50 py-16 animate-fade-in">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="text-3xl font-black text-gray-900 mb-10">Keranjang Belanja</h1>

          {cart.length === 0 ? (
            <div className="bg-white p-16 rounded-3xl border border-gray-100 text-center shadow-sm max-w-md mx-auto">
              <ShoppingCart className="mx-auto text-gray-200 mb-4" size={48} />
              <h4 className="text-lg font-bold text-gray-900">Keranjang Masih Kosong</h4>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">Yuk, penuhi keranjang Anda dengan hasil panen terbaik langsung dari petani lokal kita.</p>
              <button onClick={() => navigateTo('marketplace')} className="mt-6 px-6 py-3 bg-green-600 text-white font-bold text-sm rounded-xl hover:bg-green-700 transition-all shadow-md">Lanjut Belanja</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-5">
                    <img src={item.product.image} alt={item.product.name} className="w-20 h-20 rounded-xl object-cover border border-gray-100" />
                    <div className="flex-grow w-full">
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.product.name}</h4>
                      <p className="text-[11px] text-gray-500 mt-1 font-medium bg-gray-50 w-fit px-2 py-0.5 rounded">Dikirim dari: {item.product.seller}</p>
                      <p className="text-sm font-black text-green-600 mt-2">Rp {item.product.price.toLocaleString('id-ID')}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white border border-gray-200 px-3 py-2 rounded-xl self-end sm:self-auto">
                      <button 
                        onClick={() => setCart(prev => prev.map(p => p.product.id === item.product.id && p.qty > 1 ? { ...p, qty: p.qty - 1 } : p))}
                        className="text-gray-400 hover:text-green-600 focus:outline-none"
                      >
                        −
                      </button>
                      <span className="text-xs font-bold text-gray-900 w-4 text-center">{item.qty}</span>
                      <button 
                        onClick={() => setCart(prev => prev.map(p => p.product.id === item.product.id ? { ...p, qty: p.qty + 1 } : p))}
                        className="text-gray-400 hover:text-green-600 focus:outline-none"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-fit space-y-6 sticky top-28">
                <h3 className="font-black text-gray-900 text-lg border-b border-gray-100 pb-4">Ringkasan Belanja</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex justify-between font-medium">
                    <span>Total Harga ({cart.reduce((a,c) => a + c.qty, 0)} Barang)</span>
                    <span>Rp {total.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Ongkos Kirim Jaringan Petani</span>
                    <span className="text-green-600 font-bold uppercase text-[10px] bg-green-50 px-2 py-1 rounded">Gratis</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
                  <div className="flex justify-between font-black text-gray-900 text-lg mb-2">
                    <span>Total Tagihan</span>
                    <span className="text-green-600">Rp {total.toLocaleString('id-ID')}</span>
                  </div>
                  <button 
                    onClick={handleCheckout}
                    className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-green-600/20"
                  >
                    Beli Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="font-sans text-gray-900 selection:bg-green-200 selection:text-green-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; overflow-x: hidden; background-color: #fcfcfc; }
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slide-down 0.2s ease-out; }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        /* Custom scrollbar for chat */
        .hide-scrollbar::-webkit-scrollbar { width: 6px; }
        .hide-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .hide-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 10px; }
      `}</style>

      {/* Global Toast Notification */}
      {notification && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-gray-900/95 backdrop-blur-md text-white px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-3 animate-slide-down border border-white/10">
          <Info className={notification.type === 'info' ? "text-blue-400" : "text-green-400"} size={18} />
          <span className="text-xs font-bold tracking-wide">{notification.text}</span>
        </div>
      )}

      <Header />

      <main className="min-h-screen">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'marketplace' && <MarketplacePage />}
        {currentPage === 'productDetail' && <ProductDetailPage />}
        {currentPage === 'wishlist' && <WishlistPage />}
        {currentPage === 'cart' && <CartPage />}
        {currentPage === 'faq' && <FAQPage />}
        {currentPage === 'articles' && <ArticlesPage />}
        {currentPage === 'auth' && <AuthPage />}
        {currentPage === 'seller-dashboard' && <SellerDashboard />}
        {currentPage === 'admin-dashboard' && <AdminDashboard />}
      </main>

      <footer className="bg-gray-950 text-gray-400 py-16 border-t-4 border-green-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-900/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="container mx-auto px-4 max-w-6xl grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <NusantaraLogo className="w-10 h-10 opacity-90" />
              <span className="text-2xl font-black text-white">Nusantara <span className="text-green-500">Mart</span></span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed max-w-md">Platform agribisnis digital terdepan di Indonesia. Menghubungkan langsung ladang petani lokal dengan meja makan Anda demi ketahanan pangan yang lebih baik.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Eksplorasi</h4>
            <ul className="space-y-3 text-sm">
              <li><button onClick={() => navigateTo('home')} className="hover:text-green-400 transition-colors">Beranda Utama</button></li>
              <li><button onClick={() => navigateTo('marketplace')} className="hover:text-green-400 transition-colors">Katalog Marketplace</button></li>
              <li><button onClick={() => navigateTo('articles')} className="hover:text-green-400 transition-colors">Edukasi Tani</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Bantuan</h4>
            <ul className="space-y-3 text-sm">
              <li><button onClick={() => navigateTo('faq')} className="hover:text-green-400 transition-colors">Pusat FAQ</button></li>
              <li><button className="hover:text-green-400 transition-colors">Cara Mendaftar Mitra</button></li>
              <li><button className="hover:text-green-400 transition-colors">Kebijakan Privasi</button></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 max-w-6xl mt-12 pt-8 border-t border-gray-900 text-xs text-center text-gray-600">
          &copy; 2026 Nusantara Mart - Ekosistem Pertanian Digital Indonesia.
        </div>
      </footer>

      {/* --- FLOATING AI ASSISTANT --- */}
      <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end">
        {isBotOpen && (
          <div className="bg-white rounded-[2rem] shadow-2xl border border-gray-150 w-[360px] h-[520px] mb-4 flex flex-col overflow-hidden animate-slide-up origin-bottom-right">
            <div className="bg-gradient-to-r from-green-600 to-green-800 p-5 flex items-center justify-between text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 shadow-inner">
                  <Bot size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">NusantaraBot ✨</h3>
                  <p className="text-[10px] text-green-100 font-medium">Asisten Agribisnis AI</p>
                </div>
              </div>
              <button onClick={() => setIsBotOpen(false)} className="relative z-10 text-white hover:bg-white/20 p-1.5 rounded-full transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="flex-grow p-5 overflow-y-auto bg-gray-50 flex flex-col gap-4 hide-scrollbar">
              {botMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3.5 text-xs leading-relaxed font-medium ${msg.role === 'user' ? 'bg-green-600 text-white rounded-2xl rounded-br-sm shadow-md' : 'bg-white text-gray-700 shadow-sm border border-gray-150 rounded-2xl rounded-bl-sm'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isBotThinking && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-500 shadow-sm border border-gray-150 rounded-2xl rounded-bl-sm p-3 flex items-center gap-2.5 text-[11px] font-bold">
                    <Loader2 size={14} className="animate-spin text-green-500" />
                    Memproses referensi pertanian...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendBotMessage} className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
              <input 
                type="text" 
                value={botInput}
                onChange={(e) => setBotInput(e.target.value)}
                placeholder="Tanyakan resep, pupuk, atau tips..." 
                className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-3 text-xs outline-none focus:ring-2 focus:ring-green-500 transition-all font-medium"
              />
              <button 
                type="submit" 
                disabled={isBotThinking || !botInput.trim()}
                className="w-11 h-11 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-all shadow-md shadow-green-500/20"
              >
                <Send size={16} className={botInput.trim() ? "ml-1" : ""} />
              </button>
            </form>
          </div>
        )}

        {!isBotOpen && (
          <button 
            onClick={() => setIsBotOpen(true)}
            className="group flex items-center justify-center w-16 h-16 bg-gradient-to-tr from-green-600 to-green-400 text-white rounded-full shadow-2xl shadow-green-500/40 hover:scale-105 transition-all duration-300 relative"
          >
            <Bot size={28} className="group-hover:animate-bounce" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center animate-pulse"></span>
          </button>
        )}
      </div>
    </div>
  );
}