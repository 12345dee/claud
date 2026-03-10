import { useState, useMemo } from "react";

const products = [
  { id: 1, name: "Nginx Load Balancer", category: "Networking", price: 29, rating: 4.8, emoji: "⚡", desc: "High-performance reverse proxy and load balancer for your stack." },
  { id: 2, name: "Redis Cache Layer", category: "Database", price: 49, rating: 4.9, emoji: "🔥", desc: "In-memory data structure store for blazing-fast caching." },
  { id: 3, name: "Prometheus Monitor", category: "Monitoring", price: 39, rating: 4.7, emoji: "📊", desc: "Open-source systems monitoring and alerting toolkit." },
  { id: 4, name: "Docker Compose Kit", category: "Containers", price: 19, rating: 4.6, emoji: "🐳", desc: "Define and run multi-container Docker applications easily." },
  { id: 5, name: "Kubernetes Helm", category: "Containers", price: 59, rating: 4.9, emoji: "☸️", desc: "Package manager for Kubernetes, manage complex deployments." },
  { id: 6, name: "Grafana Dashboard", category: "Monitoring", price: 35, rating: 4.8, emoji: "📈", desc: "Beautiful analytics and monitoring dashboards for your infra." },
  { id: 7, name: "Vault Secrets Mgr", category: "Security", price: 79, rating: 4.9, emoji: "🔐", desc: "Secure, store and tightly control access to secrets and tokens." },
  { id: 8, name: "Terraform IaC", category: "Infrastructure", price: 45, rating: 4.7, emoji: "🏗️", desc: "Infrastructure as Code tool for building cloud resources." },
  { id: 9, name: "Jenkins Pipeline", category: "CI/CD", price: 25, rating: 4.5, emoji: "🔄", desc: "Open-source automation server for CI/CD pipelines." },
  { id: 10, name: "Ansible Playbook", category: "Automation", price: 33, rating: 4.6, emoji: "🤖", desc: "Agentless IT automation for configuration management." },
  { id: 11, name: "ELK Log Stack", category: "Monitoring", price: 55, rating: 4.8, emoji: "🔍", desc: "Elasticsearch, Logstash & Kibana for log analysis at scale." },
  { id: 12, name: "ArgoCD GitOps", category: "CI/CD", price: 42, rating: 4.9, emoji: "🚀", desc: "Declarative GitOps CD tool for Kubernetes deployments." },
];

const categories = ["All", ...Array.from(new Set(products.map(p => p.category)))];

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0a0f; color: #e8e8f0; font-family: 'Syne', sans-serif; min-height: 100vh; }
  .app { min-height: 100vh; background: #0a0a0f; background-image: radial-gradient(ellipse 80% 50% at 20% 10%, rgba(0,255,170,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 90%, rgba(0,120,255,0.07) 0%, transparent 60%); }
  .header { border-bottom: 1px solid rgba(255,255,255,0.07); padding: 0 2rem; display: flex; align-items: center; justify-content: space-between; height: 64px; position: sticky; top: 0; background: rgba(10,10,15,0.92); backdrop-filter: blur(12px); z-index: 100; }
  .logo { font-family: 'Space Mono', monospace; font-size: 1.1rem; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px; }
  .logo-dot { width: 8px; height: 8px; border-radius: 50%; background: #00ffaa; box-shadow: 0 0 10px #00ffaa; animation: pulse 2s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.8); } }
  .cart-btn { background: rgba(0,255,170,0.1); border: 1px solid rgba(0,255,170,0.3); color: #00ffaa; padding: 8px 18px; border-radius: 6px; font-family: 'Space Mono', monospace; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.2s; }
  .cart-btn:hover { background: rgba(0,255,170,0.18); border-color: #00ffaa; box-shadow: 0 0 20px rgba(0,255,170,0.15); }
  .cart-count { background: #00ffaa; color: #0a0a0f; border-radius: 50%; width: 18px; height: 18px; font-size: 0.7rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .main { max-width: 1300px; margin: 0 auto; padding: 2.5rem 2rem; }
  .hero { margin-bottom: 2.5rem; }
  .hero h1 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; line-height: 1.05; letter-spacing: -2px; margin-bottom: 0.5rem; }
  .hero h1 span { color: #00ffaa; text-shadow: 0 0 30px rgba(0,255,170,0.4); }
  .hero p { color: rgba(255,255,255,0.4); font-family: 'Space Mono', monospace; font-size: 0.8rem; }
  .controls { display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; align-items: center; }
  .search-wrap { flex: 1; min-width: 220px; position: relative; }
  .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.3); pointer-events: none; }
  .search-input { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 10px 14px 10px 38px; color: #e8e8f0; font-family: 'Space Mono', monospace; font-size: 0.8rem; outline: none; transition: all 0.2s; }
  .search-input::placeholder { color: rgba(255,255,255,0.25); }
  .search-input:focus { border-color: rgba(0,255,170,0.4); background: rgba(255,255,255,0.06); }
  .filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .filter-btn { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.5); padding: 8px 14px; border-radius: 6px; font-family: 'Space Mono', monospace; font-size: 0.72rem; cursor: pointer; transition: all 0.2s; }
  .filter-btn:hover { border-color: rgba(0,255,170,0.3); color: #00ffaa; }
  .filter-btn.active { background: rgba(0,255,170,0.1); border-color: #00ffaa; color: #00ffaa; }
  .results-info { font-family: 'Space Mono', monospace; font-size: 0.72rem; color: rgba(255,255,255,0.3); margin-bottom: 1.5rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.25rem; }
  .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; transition: all 0.25s; position: relative; overflow: hidden; }
  .card:hover { border-color: rgba(0,255,170,0.2); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
  .card-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .card-emoji { font-size: 2rem; line-height: 1; }
  .card-category { font-family: 'Space Mono', monospace; font-size: 0.65rem; color: rgba(0,255,170,0.7); background: rgba(0,255,170,0.08); border: 1px solid rgba(0,255,170,0.15); border-radius: 4px; padding: 3px 8px; text-transform: uppercase; }
  .card-name { font-size: 1rem; font-weight: 700; color: #fff; }
  .card-desc { font-size: 0.8rem; color: rgba(255,255,255,0.4); line-height: 1.5; flex: 1; }
  .card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; border-top: 1px solid rgba(255,255,255,0.06); }
  .card-price { font-family: 'Space Mono', monospace; font-size: 1.1rem; font-weight: 700; color: #fff; }
  .card-rating { font-family: 'Space Mono', monospace; font-size: 0.7rem; color: rgba(255,200,0,0.8); }
  .add-btn { background: rgba(0,255,170,0.12); border: 1px solid rgba(0,255,170,0.25); color: #00ffaa; padding: 7px 14px; border-radius: 6px; font-family: 'Space Mono', monospace; font-size: 0.72rem; cursor: pointer; transition: all 0.2s; }
  .add-btn:hover { background: rgba(0,255,170,0.22); border-color: #00ffaa; }
  .cart-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 200; backdrop-filter: blur(4px); }
  .cart-panel { position: fixed; top: 0; right: 0; bottom: 0; width: 380px; background: #111118; border-left: 1px solid rgba(255,255,255,0.08); z-index: 201; display: flex; flex-direction: column; animation: slideIn 0.25s ease; }
  @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
  .cart-header { padding: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.07); display: flex; justify-content: space-between; align-items: center; }
  .cart-title { font-size: 1.1rem; font-weight: 700; color: #fff; }
  .close-btn { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.5); width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
  .close-btn:hover { color: #fff; }
  .cart-items { flex: 1; overflow-y: auto; padding: 1rem 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
  .cart-item { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 8px; padding: 1rem; display: flex; gap: 0.75rem; align-items: center; }
  .ci-emoji { font-size: 1.5rem; }
  .ci-info { flex: 1; }
  .ci-name { font-size: 0.85rem; font-weight: 600; color: #fff; margin-bottom: 2px; }
  .ci-price { font-family: 'Space Mono', monospace; font-size: 0.75rem; color: #00ffaa; }
  .ci-qty { display: flex; align-items: center; gap: 8px; }
  .qty-btn { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); color: #fff; width: 24px; height: 24px; border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
  .qty-btn:hover { background: rgba(255,255,255,0.12); }
  .qty-num { font-family: 'Space Mono', monospace; font-size: 0.8rem; color: #fff; min-width: 16px; text-align: center; }
  .cart-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; color: rgba(255,255,255,0.2); font-family: 'Space Mono', monospace; font-size: 0.8rem; }
  .cart-empty span { font-size: 3rem; }
  .cart-footer { padding: 1.5rem; border-top: 1px solid rgba(255,255,255,0.07); }
  .cart-total { display: flex; justify-content: space-between; margin-bottom: 1rem; font-weight: 700; }
  .cart-total-label { color: rgba(255,255,255,0.5); font-size: 0.85rem; }
  .cart-total-val { font-family: 'Space Mono', monospace; font-size: 1.1rem; color: #00ffaa; }
  .checkout-btn { width: 100%; background: #00ffaa; color: #0a0a0f; border: none; padding: 13px; border-radius: 8px; font-family: 'Space Mono', monospace; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: all 0.2s; }
  .checkout-btn:hover { background: #00e699; box-shadow: 0 0 20px rgba(0,255,170,0.3); }
  .checkout-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .toast { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%) translateY(100px); background: rgba(0,255,170,0.12); border: 1px solid rgba(0,255,170,0.3); color: #00ffaa; padding: 10px 20px; border-radius: 8px; font-family: 'Space Mono', monospace; font-size: 0.78rem; z-index: 300; transition: transform 0.3s ease; }
  .toast.show { transform: translateX(-50%) translateY(0); }
`;

export default function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "" });

  const filtered = useMemo(() => products.filter(p => {
    const matchCat = category === "All" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.desc.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }), [search, category]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  function showToast(msg) {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: "" }), 2000);
  }

  function addToCart(product) {
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.emoji} ${product.name} added!`);
  }

  function changeQty(id, delta) {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  }

  function handleCheckout() {
    showToast("🚀 Order placed! Happy deploying!");
    setCart([]);
    setCartOpen(false);
  }

  return (
    <>
      <style>{style}</style>
      <div className="app">
        <header className="header">
          <div className="logo"><div className="logo-dot" />DevOps Store</div>
          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            🛒 Cart {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </header>
        <main className="main">
          <div className="hero">
            <h1>Tools for<br />Modern <span>DevOps</span></h1>
            <p>// {products.length} tools available — pick your stack</p>
          </div>
          <div className="controls">
            <div className="search-wrap">
              <span className="search-icon">⌕</span>
              <input className="search-input" placeholder="Search tools..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filters">
              {categories.map(cat => (
                <button key={cat} className={`filter-btn${category === cat ? " active" : ""}`} onClick={() => setCategory(cat)}>{cat}</button>
              ))}
            </div>
          </div>
          <div className="results-info">{filtered.length} result{filtered.length !== 1 ? "s" : ""}{search ? ` for "${search}"` : ""}</div>
          <div className="grid">
            {filtered.length === 0 && <div style={{gridColumn:"1/-1",textAlign:"center",padding:"4rem",color:"rgba(255,255,255,0.2)",fontFamily:"monospace"}}>No tools found.</div>}
            {filtered.map(p => {
              const inCart = cart.find(i => i.id === p.id);
              return (
                <div key={p.id} className="card">
                  <div className="card-top"><span className="card-emoji">{p.emoji}</span><span className="card-category">{p.category}</span></div>
                  <div className="card-name">{p.name}</div>
                  <div className="card-desc">{p.desc}</div>
                  <div className="card-footer">
                    <div><div className="card-price">${p.price}/mo</div><div className="card-rating">★ {p.rating}</div></div>
                    <button className="add-btn" onClick={() => addToCart(p)}>{inCart ? `In cart (${inCart.qty})` : "+ Add"}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
        {cartOpen && (
          <>
            <div className="cart-overlay" onClick={() => setCartOpen(false)} />
            <div className="cart-panel">
              <div className="cart-header">
                <div className="cart-title">Your Cart ({cartCount})</div>
                <button className="close-btn" onClick={() => setCartOpen(false)}>✕</button>
              </div>
              {cart.length === 0 ? (
                <div className="cart-empty"><span>🛒</span><div>Your cart is empty</div></div>
              ) : (
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div className="ci-emoji">{item.emoji}</div>
                      <div className="ci-info">
                        <div className="ci-name">{item.name}</div>
                        <div className="ci-price">${item.price}/mo × {item.qty} = ${item.price * item.qty}</div>
                      </div>
                      <div className="ci-qty">
                        <button className="qty-btn" onClick={() => changeQty(item.id, -1)}>−</button>
                        <span className="qty-num">{item.qty}</span>
                        <button className="qty-btn" onClick={() => changeQty(item.id, 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="cart-footer">
                <div className="cart-total"><span className="cart-total-label">Total / month</span><span className="cart-total-val">${cartTotal}</span></div>
                <button className="checkout-btn" disabled={cart.length === 0} onClick={handleCheckout}>DEPLOY STACK →</button>
              </div>
            </div>
          </>
        )}
        <div className={`toast${toast.show ? " show" : ""}`}>{toast.msg}</div>
      </div>
    </>
  );
}
