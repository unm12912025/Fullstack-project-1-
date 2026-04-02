import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cartAPI } from "../services/api";
import "./LandingPage.css";

// ── Data ──────────────────────────────────────────────────
const CATEGORIES = [
  { id: 1, name: "Men's Collection", count: "124 pieces", emoji: "🧥", tag: "NEW SEASON" },
  { id: 2, name: "Women's Couture", count: "213 pieces", emoji: "👗", tag: "BESTSELLER" },
  { id: 3, name: "Accessories", count: "89 pieces",  emoji: "👜", tag: "LIMITED" },
  { id: 4, name: "Fine Jewelry",  count: "56 pieces",  emoji: "💍", tag: "EXCLUSIVE" },
];

const PRODUCTS = [
  { id: 1, name: "Obsidian Trench Coat",    price: 18999, originalPrice: 24999, category: "Men",    badge: "NEW",    rating: 4.8, reviews: 124, emoji: "🧥", gradient: "from-slate to-charcoal" },
  { id: 2, name: "Silk Drape Evening Gown", price: 32500, originalPrice: null,  category: "Women",  badge: "ICONIC", rating: 4.9, reviews: 89,  emoji: "👗", gradient: "from-rose to-gold" },
  { id: 3, name: "Italian Leather Tote",    price: 8750,  originalPrice: 12000, category: "Bags",   badge: "SALE",   rating: 4.7, reviews: 207, emoji: "👜", gradient: "from-tan to-brown" },
  { id: 4, name: "Diamond Pavé Cuff",       price: 45000, originalPrice: null,  category: "Jewelry",badge: "RARE",   rating: 5.0, reviews: 34,  emoji: "💎", gradient: "from-blue to-white" },
  { id: 5, name: "Cashmere Wrap Blazer",    price: 14500, originalPrice: 19000, category: "Women",  badge: "SALE",   rating: 4.6, reviews: 156, emoji: "🧣", gradient: "from-cream to-beige" },
  { id: 6, name: "Suede Chelsea Boots",     price: 11200, originalPrice: null,  category: "Men",    badge: "HOT",    rating: 4.8, reviews: 98,  emoji: "👢", gradient: "from-brown to-dark" },
];

const MARQUEE_ITEMS = [
  "FREE SHIPPING ABOVE ₹5,000", "NEW ARRIVALS EVERY FRIDAY",
  "MEMBERS GET 15% OFF", "CURATED LUXURY SINCE 2020",
  "EASY 30-DAY RETURNS", "OVER 10,000 HAPPY CUSTOMERS",
];

const TESTIMONIALS = [
  { name: "Priya Mehta",    city: "Mumbai",    stars: 5, text: "Absolutely stunning quality. The packaging itself felt like a gift. LUXE has completely changed how I shop for fashion.", avatar: "P" },
  { name: "Rohan Kapoor",   city: "Delhi",     stars: 5, text: "I was skeptical at first, but the trench coat exceeded every expectation. Craftsmanship is unreal for the price.", avatar: "R" },
  { name: "Aanya Sharma",   city: "Bangalore", stars: 5, text: "My go-to for every special occasion. The style concierge helped me find the perfect gown for my anniversary.", avatar: "A" },
];

// ── Component ─────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState({ items: [], subtotal: 0, total: 0 });
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const heroRef = useRef(null);

  const HERO_SLIDES = [
    { headline: "Dress Like", accent: "Royalty.", sub: "The new AW-2026 collection has arrived.", cta: "Explore Now", bg: "#0a0a0a", accentColor: "#c9a84c" },
    { headline: "Elegance", accent: "Redefined.", sub: "Handcrafted pieces from master artisans.", cta: "Shop Women", bg: "#0d0b09", accentColor: "#d4af6c" },
    { headline: "Bold.Refined.", accent: "Iconic.", sub: "For those who refuse to blend in.", cta: "Shop Men", bg: "#090c0f", accentColor: "#8fafd4" },
  ];

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("luxe_session") || "null");
    setSession(stored);
    const timer = setInterval(() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length), 5000);
    // Fetch cart from backend if logged in
    if (localStorage.getItem("luxe_token")) {
      fetchCart();
    }
    return () => clearInterval(timer);
  }, []);

  const fetchCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCart(response.data.cart);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const handleLogout = () => {
    localStorage.removeItem("luxe_session");
    localStorage.removeItem("luxe_token");
    localStorage.removeItem("luxe_refresh_token");
    setSession(null);
    navigate("/login");
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      showToast(prev.includes(id) ? "Removed from wishlist" : "Added to wishlist ♥");
      return next;
    });
  };

  const addToCart = async (product) => {
    if (!localStorage.getItem("luxe_token")) {
      showToast("Please login to add items to cart");
      setTimeout(() => navigate("/login"), 1000);
      return;
    }
    try {
      // For backend products (with _id), use productId
      // For demo products, use local state
      if (product._id) {
        await cartAPI.addItem(product._id, 1);
        await fetchCart();
      } else {
        // Demo product - add to local cart
        setCart((prev) => {
          const items = prev.items || [];
          const exists = items.find((x) => x.localId === product.id);
          const updatedItems = exists
            ? items.map((x) => x.localId === product.id ? { ...x, quantity: x.quantity + 1 } : x)
            : [...items, { localId: product.id, product: { name: product.name }, price: product.price, quantity: 1 }];
          return { ...prev, items: updatedItems, subtotal: updatedItems.reduce((s, i) => s + i.price * i.quantity, 0), total: updatedItems.reduce((s, i) => s + i.price * i.quantity, 0) };
        });
      }
      showToast(`${product.name} added to cart`);
    } catch (error) {
      showToast(error.message || "Failed to add item");
    }
  };

  const removeFromCart = async (itemId, isLocal) => {
    if (isLocal) {
      setCart((prev) => ({ ...prev, items: prev.items.filter((x) => x.localId !== itemId) }));
      return;
    }
    try {
      await cartAPI.removeItem(itemId);
      await fetchCart();
      showToast("Item removed from cart");
    } catch (error) {
      showToast("Failed to remove item");
    }
  };
  const cartItems = cart?.items || [];
  const cartTotal = cart?.total || 0;
  const cartCount = cartItems.reduce((sum, x) => sum + x.quantity, 0);

  const filters = ["All", "Men", "Women", "Bags", "Jewelry"];
  const filteredProducts = activeFilter === "All"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeFilter);

  const searchResults = searchQuery.length > 1
    ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const slide = HERO_SLIDES[heroIndex];

  return (
    <div className="land-root">
      {/* ── Toast ── */}
      {toastMsg && <div className="toast">{toastMsg}</div>}

      {/* ── Nav ── */}
      <nav className="nav">
        <div className="nav-inner">
          <button className="hamburger" onClick={() => setMenuOpen((p) => !p)}>
            <span /><span /><span />
          </button>

          <a className="nav-logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>LUXE</a>

          <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
            {["Collections", "New In", "Sale", "About"].map((item) => (
              <li key={item}><a href="#" className="nav-link" onClick={() => setMenuOpen(false)}>{item}</a></li>
            ))}
          </ul>

          <div className="nav-actions">
            <button className="nav-icon-btn" onClick={() => setSearchOpen((p) => !p)} title="Search">
              🔍
            </button>
            <button className="nav-icon-btn wishlist-btn" title="Wishlist">
              ♥ {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
            </button>
            <button className="nav-icon-btn cart-btn" onClick={() => setCartOpen(true)} title="Cart">
              🛍 {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>
            {session ? (
              <div className="avatar-wrap">
                <div className="user-avatar" title={session.name}>
                  {session.name?.[0]?.toUpperCase()}
                </div>
                <div className="avatar-dropdown">
                  <p className="dd-name">{session.name}</p>
                  <a href="#" className="dd-link" onClick={() => navigate("/orders")}>My Orders</a>
                  <a href="#" className="dd-link">Wishlist</a>
                  <button className="dd-logout" onClick={handleLogout}>Sign Out</button>
                </div>
              </div>
            ) : (
              <button className="nav-signin-btn" onClick={() => navigate("/login")}>Sign In</button>
            )}
          </div>
        </div>

        {/* Search dropdown */}
        {searchOpen && (
          <div className="search-bar-wrap">
            <input
              className="search-input"
              placeholder="Search LUXE..."
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((p) => (
                  <div key={p.id} className="search-result-item" onClick={() => { addToCart(p); setSearchOpen(false); setSearchQuery(""); }}>
                    <span>{p.emoji} {p.name}</span>
                    <span className="sr-price">₹{p.price.toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* ── Marquee ── */}
      <div className="marquee-strip">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="marquee-item">
              {item} <span className="marquee-dot">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Hero ── */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg-grid" />
        <div className="hero-content">
          <p className="hero-eyebrow">AW — 2026 COLLECTION</p>
          <h1 className="hero-headline" key={heroIndex}>
            {slide.headline}{" "}
            <span className="hero-accent">{slide.accent}</span>
          </h1>
          <p className="hero-sub" key={`sub-${heroIndex}`}>{slide.sub}</p>
          <div className="hero-ctas">
            <button
              className="hero-btn-primary"
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
            >
              {slide.cta}
            </button>
            <button
              className="hero-btn-ghost"
              onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}
            >
              Browse Categories
            </button>
          </div>
          <div className="hero-stats">
            {[["10K+", "Happy Customers"], ["500+", "Luxury Brands"], ["100%", "Authentic"], ["Free", "Returns"]].map(([num, label]) => (
              <div key={label} className="stat-item">
                <span className="stat-num">{num}</span>
                <span className="stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hero slides indicator */}
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} className={`hero-dot ${i === heroIndex ? "active" : ""}`} onClick={() => setHeroIndex(i)} />
          ))}
        </div>

        {/* Floating cards */}
        <div className="hero-float-card card-a">
          <span className="float-icon">🔥</span>
          <div>
            <p className="float-title">Trending Now</p>
            <p className="float-sub">Silk Evening Gowns</p>
          </div>
        </div>
        <div className="hero-float-card card-b">
          <span className="float-icon">✨</span>
          <div>
            <p className="float-title">Members Save</p>
            <p className="float-sub">Up to 15% off</p>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="categories-section" id="categories">
        <div className="section-header">
          <p className="section-eyebrow">SHOP BY</p>
          <h2 className="section-title">Our Categories</h2>
        </div>
        <div className="categories-grid">
          {CATEGORIES.map((cat, i) => (
            <div key={cat.id} className="cat-card" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="cat-tag">{cat.tag}</div>
              <div className="cat-emoji">{cat.emoji}</div>
              <h3 className="cat-name">{cat.name}</h3>
              <p className="cat-count">{cat.count}</p>
              <button className="cat-btn">Explore →</button>
            </div>
          ))}
        </div>
      </section>

      {/* ── Products ── */}
      <section className="products-section" id="products">
        <div className="section-header">
          <p className="section-eyebrow">HANDPICKED FOR YOU</p>
          <h2 className="section-title">Featured Products</h2>
        </div>

        {/* Filter tabs */}
        <div className="filter-tabs">
          {filters.map((f) => (
            <button
              key={f}
              className={`filter-tab ${activeFilter === f ? "active" : ""}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="products-grid">
          {filteredProducts.map((product, i) => (
            <div key={product.id} className="product-card" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="product-img-wrap">
                <div className="product-img-placeholder">
                  <span className="product-emoji">{product.emoji}</span>
                </div>
                <span className={`product-badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>
                <button
                  className={`wishlist-heart ${wishlist.includes(product.id) ? "wishlisted" : ""}`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                >
                  {wishlist.includes(product.id) ? "♥" : "♡"}
                </button>
                <div className="product-overlay">
                  <button className="quick-add" onClick={() => addToCart(product)}>+ Add to Cart</button>
                </div>
              </div>
              <div className="product-info">
                <p className="product-category">{product.category}</p>
                <h3 className="product-name">{product.name}</h3>
                <div className="product-rating">
                  {"★".repeat(Math.floor(product.rating))}
                  <span className="rating-num">{product.rating}</span>
                  <span className="rating-reviews">({product.reviews})</span>
                </div>
                <div className="product-price-row">
                  <span className="product-price">₹{product.price.toLocaleString("en-IN")}</span>
                  {product.originalPrice && (
                    <span className="product-original">₹{product.originalPrice.toLocaleString("en-IN")}</span>
                  )}
                </div>
                <button className="add-to-cart-btn" onClick={() => addToCart(product)}>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Banner CTA ── */}
      <section className="promo-banner">
        <div className="promo-grid-bg" />
        <div className="promo-content">
          <p className="promo-eyebrow">LIMITED TIME OFFER</p>
          <h2 className="promo-title">Get 15% Off Your First Order</h2>
          <p className="promo-sub">Join LUXE members and unlock exclusive discounts, early access, and free shipping.</p>
          <div className="promo-input-row">
            <input className="promo-email" placeholder="Enter your email address" type="email" />
            <button className="promo-btn">Claim Offer</button>
          </div>
          <p className="promo-disclaimer">No spam. Unsubscribe anytime.</p>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="testimonials-section">
        <div className="section-header">
          <p className="section-eyebrow">WHAT THEY SAY</p>
          <h2 className="section-title">Customer Love</h2>
        </div>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="testimonial-card" style={{ animationDelay: `${i * 0.12}s` }}>
              <div className="test-stars">{"★".repeat(t.stars)}</div>
              <p className="test-text">"{t.text}"</p>
              <div className="test-author">
                <div className="test-avatar">{t.avatar}</div>
                <div>
                  <p className="test-name">{t.name}</p>
                  <p className="test-city">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <h3 className="footer-logo">LUXE</h3>
            <p className="footer-desc">Curated luxury for the discerning few. Premium fashion and lifestyle since 2020.</p>
            <div className="social-icons">
              {["Instagram", "Twitter", "Pinterest", "TikTok"].map((s) => (
                <a key={s} href="#" className="social-link">{s[0]}</a>
              ))}
            </div>
          </div>
          {[
            { title: "Shop", links: ["New Arrivals", "Men", "Women", "Jewelry", "Accessories", "Sale"] },
            { title: "Help", links: ["Track Order", "Returns", "Size Guide", "Contact Us", "FAQ"] },
            { title: "Company", links: ["About LUXE", "Careers", "Press", "Sustainability"] },
          ].map((col) => (
            <div key={col.title} className="footer-col">
              <h4 className="footer-col-title">{col.title}</h4>
              <ul className="footer-links">
                {col.links.map((link) => (
                  <li key={link}><a href="#" className="footer-link">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>© 2026 LUXE. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </footer>

      {/* ── Cart Drawer ── */}
      <div className={`cart-overlay ${cartOpen ? "open" : ""}`} onClick={() => setCartOpen(false)} />
      <div className={`cart-drawer ${cartOpen ? "open" : ""}`}>
        <div className="cart-header">
          <h3>Your Cart ({cartCount})</h3>
          <button className="cart-close" onClick={() => setCartOpen(false)}>✕</button>
        </div>
        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon">🛍</span>
            <p>Your cart is empty</p>
            <button className="cart-shop-btn" onClick={() => setCartOpen(false)}>Start Shopping</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item._id || item.localId} className="cart-item">
                  <div className="cart-item-emoji">📦</div>
                  <div className="cart-item-info">
                    <p className="ci-name">{item.product?.name}</p>
                    <p className="ci-price">₹{(item.price * item.quantity).toLocaleString("en-IN")} × {item.quantity}</p>
                  </div>
                  <button className="ci-remove" onClick={() => removeFromCart(item._id || item.localId, !item._id)}>✕</button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total-row">
                <span>Total</span>
                <span className="cart-total-amt">₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>
              <button className="checkout-btn" onClick={() => { setCartOpen(false); navigate("/checkout"); }}>Proceed to Checkout →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}