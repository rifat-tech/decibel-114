import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { ShopperProvider } from './context/ShopperContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import { Spinner } from './components/ui';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Compare from './pages/Compare';
import CompareBar from './pages/CompareBar';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderPlaced from './pages/OrderPlaced';
import Track from './pages/Track';
import Account from './pages/Account';
import { Login, Register } from './pages/Auth';
import { InfoPage, NotFound, Quote, Wishlist } from './pages/Misc';
import { Agriculture, ITSolutions } from './pages/Segment';
import SegmentGate from './components/SegmentGate';
import { HASH } from './config';
import { trackPage } from './lib/analytics';

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Analytics = lazy(() => import('./pages/admin/Analytics'));
const Orders = lazy(() => import('./pages/admin/Orders'));
const Leads = lazy(() => import('./pages/admin/Leads'));
const Customers = lazy(() => import('./pages/admin/Customers'));
const Inbox = lazy(() => import('./pages/admin/Inbox'));
const AdminProducts = lazy(() => import('./pages/admin/Products').then((m) => ({ default: m.AdminProducts })));
const ProductForm = lazy(() => import('./pages/admin/Products').then((m) => ({ default: m.ProductForm })));
const ImportExport = lazy(() => import('./pages/admin/ImportExport'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const Coupons = lazy(() => import('./pages/admin/Coupons'));
const People = lazy(() => import('./pages/admin/People'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const Content = lazy(() => import('./pages/admin/Content'));
const Card = lazy(() => import('./pages/Card'));
const AdminCards = lazy(() => import('./pages/admin/Cards'));
const InvoicePage = lazy(() => import('./pages/admin/InvoicePage'));
const NewInvoice = lazy(() => import('./pages/admin/NewInvoice'));
const Invoices = lazy(() => import('./pages/admin/Invoices'));
const Quotations = lazy(() => import('./pages/admin/Quotations'));
const NewQuotation = lazy(() => import('./pages/admin/NewQuotation'));
const QuotationPage = lazy(() => import('./pages/admin/QuotationPage'));
const ChallanPage = lazy(() => import('./pages/admin/ChallanPage'));
const CostSheets = lazy(() => import('./pages/admin/CostSheets'));
const CostSheet = lazy(() => import('./pages/admin/CostSheet'));
const Receipts = lazy(() => import('./pages/admin/Receipts'));
const ReceiptEdit = lazy(() => import('./pages/admin/ReceiptEdit'));
const ReceiptPage = lazy(() => import('./pages/admin/ReceiptPage'));

function RequireUser({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner full />;
  return user ? children : <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
}
function RequireStaff({ children, area = 'support' }) {
  const { user, isStaff, can, loading } = useAuth();
  if (loading) return <Spinner full />;
  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (!isStaff) return <Navigate to="/account" replace />;
  return can(area) ? children : <div className="admin-page"><h1>No access</h1><p className="muted">Your role does not include this section. Ask an admin to change it.</p></div>;
}

// Each page settles in with a short fade and lift; skipped for reduced motion.
function PageFade({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>;
}

function StoreLayout() {
  const loc = useLocation();
  const { content } = useStore();
  // Page background colour from Admin → Website content.
  const bg = content.site.theme?.bg;
  useEffect(() => { if (/^#[0-9a-f]{6}$/i.test(bg || '')) document.documentElement.style.setProperty('--ap-bg', bg); }, [bg]);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => { const t = setTimeout(() => trackPage(loc.pathname), 400); return () => clearTimeout(t); }, [loc.pathname]);
  return (
    <div className="store">
      <Header />
      <main className="store-main"><PageFade key={loc.pathname}><Outlet /></PageFade></main>
      <Footer />
      <CompareBar />
      <ChatWidget />
      <SegmentGate />
    </div>
  );
}

const Apple = () => <Shop preset={{ brand: 'Apple' }} heading="Apple store" intro="iPhone, Mac, iPad, Apple Watch, AirPods and accessories with official warranty." />;
const Deals = () => <Shop preset={{ deals: true, sort: 'discount' }} heading="Top deals" intro="Every product currently priced below its regular price." />;

export default function App() {
  const Router = HASH ? HashRouter : BrowserRouter;
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <AuthProvider>
          <StoreProvider>
            <CartProvider>
              <ShopperProvider>
                <Toaster position="bottom-center" toastOptions={{ duration: 2600, className: 'toast' }} />
                <Suspense fallback={<Spinner full />}>
                  <Routes>
                    <Route element={<StoreLayout />}>
                      <Route index element={<Home />} />
                      <Route path="shop" element={<Shop />} />
                      <Route path="brand/apple" element={<Apple />} />
                      <Route path="deals" element={<Deals />} />
                      <Route path="product/:slug" element={<Product />} />
                      <Route path="compare" element={<Compare />} />
                      <Route path="saved" element={<Wishlist />} />
                      <Route path="cart" element={<Cart />} />
                      <Route path="checkout" element={<Checkout />} />
                      <Route path="order/:no" element={<OrderPlaced />} />
                      <Route path="track" element={<Track />} />
                      <Route path="quote" element={<Quote />} />
                      <Route path="solutions" element={<Navigate to="/it-solutions" replace />} />
                      <Route path="it-solutions" element={<ITSolutions />} />
                      <Route path="agriculture" element={<Agriculture />} />
                      <Route path="login" element={<Login />} />
                      <Route path="register" element={<Register />} />
                      <Route path="account" element={<RequireUser><Account /></RequireUser>} />
                      <Route path="page/:slug" element={<InfoPage />} />
                      <Route path="*" element={<NotFound />} />
                    </Route>
                    <Route path="card/:slug" element={<Card />} />
                    <Route path="admin/invoice/:id" element={<RequireStaff area="sales"><InvoicePage /></RequireStaff>} />
                    <Route path="admin/quotation/:id" element={<RequireStaff area="sales"><QuotationPage /></RequireStaff>} />
                    <Route path="admin/challan/:id" element={<RequireStaff area="sales"><ChallanPage /></RequireStaff>} />
                    <Route path="admin/receipt/:id" element={<RequireStaff area="sales"><ReceiptPage /></RequireStaff>} />
                    <Route path="admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
                      <Route index element={<Dashboard />} />
                      <Route path="orders" element={<RequireStaff area="sales"><Orders /></RequireStaff>} />
                      <Route path="invoices" element={<RequireStaff area="sales"><Invoices /></RequireStaff>} />
                      <Route path="invoices/new" element={<RequireStaff area="sales"><NewInvoice /></RequireStaff>} />
                      <Route path="invoices/:id/edit" element={<RequireStaff area="sales"><NewInvoice /></RequireStaff>} />
                      <Route path="quotations" element={<RequireStaff area="sales"><Quotations /></RequireStaff>} />
                      <Route path="quotations/new" element={<RequireStaff area="sales"><NewQuotation /></RequireStaff>} />
                      <Route path="quotations/:id/edit" element={<RequireStaff area="sales"><NewQuotation /></RequireStaff>} />
                      <Route path="costsheets" element={<RequireStaff area="sales"><CostSheets /></RequireStaff>} />
                      <Route path="costsheets/:id" element={<RequireStaff area="sales"><CostSheet /></RequireStaff>} />
                      <Route path="receipts" element={<RequireStaff area="sales"><Receipts /></RequireStaff>} />
                      <Route path="receipts/new" element={<RequireStaff area="sales"><ReceiptEdit /></RequireStaff>} />
                      <Route path="receipts/:id/edit" element={<RequireStaff area="sales"><ReceiptEdit /></RequireStaff>} />
                      <Route path="leads" element={<RequireStaff area="sales"><Leads /></RequireStaff>} />
                      <Route path="customers" element={<RequireStaff area="sales"><Customers /></RequireStaff>} />
                      <Route path="inbox" element={<Inbox />} />
                      <Route path="analytics" element={<RequireStaff area="sales"><Analytics /></RequireStaff>} />
                      <Route path="products" element={<RequireStaff area="catalog"><AdminProducts /></RequireStaff>} />
                      <Route path="products/new" element={<RequireStaff area="catalog"><ProductForm /></RequireStaff>} />
                      <Route path="products/:id" element={<RequireStaff area="catalog"><ProductForm /></RequireStaff>} />
                      <Route path="import" element={<RequireStaff area="catalog"><ImportExport /></RequireStaff>} />
                      <Route path="categories" element={<RequireStaff area="catalog"><Categories /></RequireStaff>} />
                      <Route path="coupons" element={<RequireStaff area="catalog"><Coupons /></RequireStaff>} />
                      <Route path="team" element={<RequireStaff area="admin"><People /></RequireStaff>} />
                      <Route path="settings" element={<RequireStaff area="admin"><Settings /></RequireStaff>} />
                      <Route path="content" element={<RequireStaff area="admin"><Content /></RequireStaff>} />
                      <Route path="cards" element={<RequireStaff area="admin"><AdminCards /></RequireStaff>} />
                    </Route>
                  </Routes>
                </Suspense>
              </ShopperProvider>
            </CartProvider>
          </StoreProvider>
        </AuthProvider>
      </Router>
    </MotionConfig>
  );
}
