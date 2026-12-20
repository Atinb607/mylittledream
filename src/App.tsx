import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SmoothScrollProvider } from './components/SmoothScroll';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { BestsellersPage } from './pages/BestsellersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-cream-100 text-ink">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
      </div>
    </SmoothScrollProvider>
  );
}

export function App() {
  return (
    <StoreProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <StorefrontShell>
                  <HomePage />
                </StorefrontShell>
              }
            />
            <Route
              path="/bestsellers"
              element={
                <StorefrontShell>
                  <BestsellersPage />
                </StorefrontShell>
              }
            />
            <Route
              path="/category/:slug"
              element={
                <StorefrontShell>
                  <CategoryPage />
                </StorefrontShell>
              }
            />
            <Route
              path="/product/:slug"
              element={
                <StorefrontShell>
                  <ProductDetailPage />
                </StorefrontShell>
              }
            />
            <Route
              path="/about"
              element={
                <StorefrontShell>
                  <AboutPage />
                </StorefrontShell>
              }
            />
            <Route
              path="/checkout"
              element={
                <StorefrontShell>
                  <CheckoutPage />
                </StorefrontShell>
              }
            />
            <Route
              path="/track-order"
              element={
                <StorefrontShell>
                  <TrackOrderPage />
                </StorefrontShell>
              }
            />
            <Route
              path="*"
              element={
                <StorefrontShell>
                  <HomePage />
                </StorefrontShell>
              }
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </StoreProvider>
  );
}

export default App;
