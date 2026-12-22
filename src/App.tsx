import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nProvider } from '@/src/context/I18nContext';
import { StoreProvider } from '@/src/context/StoreContext';
import { ErrorBoundary } from '@/src/components/ui/ErrorBoundary';
import { ToastStack } from '@/src/components/ui/ToastStack';
import { RouteLoader } from '@/src/components/ui/Motion';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { HomePage } from '@/src/pages/HomePage';

// Lazy-load secondary routes so initial homepage loads instantly without Recharts/QR/Zod/Admin chunks
const ShopPage = lazy(() => import('@/src/pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() => import('@/src/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const AboutPage = lazy(() => import('@/src/pages/AboutAndQualityPages').then((m) => ({ default: m.AboutPage })));
const QualityPage = lazy(() => import('@/src/pages/AboutAndQualityPages').then((m) => ({ default: m.QualityPage })));
const IngredientsPage = lazy(() => import('@/src/pages/AboutAndQualityPages').then((m) => ({ default: m.IngredientsPage })));
const JournalPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.JournalPage })));
const JournalDetailPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.JournalDetailPage })));
const PromotionsPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.PromotionsPage })));
const GiftPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.GiftPage })));
const StoresPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.StoresPage })));
const FaqPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.FaqPage })));
const SearchPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.SearchPage })));
const WishlistPage = lazy(() => import('@/src/pages/JournalAndContentPages').then((m) => ({ default: m.WishlistPage })));
const DistributorsPage = lazy(() => import('@/src/pages/DistributorAndContactPages').then((m) => ({ default: m.DistributorsPage })));
const ContactPage = lazy(() => import('@/src/pages/DistributorAndContactPages').then((m) => ({ default: m.ContactPage })));
const PolicyPage = lazy(() => import('@/src/pages/DistributorAndContactPages').then((m) => ({ default: m.PolicyPage })));
const CartPage = lazy(() => import('@/src/pages/EcommercePages').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('@/src/pages/EcommercePages').then((m) => ({ default: m.CheckoutPage })));
const OrderTrackingPage = lazy(() => import('@/src/pages/EcommercePages').then((m) => ({ default: m.OrderTrackingPage })));
const AccountPage = lazy(() => import('@/src/pages/EcommercePages').then((m) => ({ default: m.AccountPage })));
const AdminDashboardPage = lazy(() => import('@/src/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const WrapPublic: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PublicLayout>
    <Suspense fallback={<RouteLoader />}>{children}</Suspense>
  </PublicLayout>
);

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <StoreProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Public Front-End */}
                <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
                <Route path="/about" element={<WrapPublic><AboutPage /></WrapPublic>} />
                <Route path="/shop" element={<WrapPublic><ShopPage /></WrapPublic>} />
                <Route path="/products/:slug" element={<WrapPublic><ProductDetailPage /></WrapPublic>} />
                <Route path="/collections/:slug" element={<WrapPublic><ShopPage /></WrapPublic>} />
                <Route path="/quality" element={<WrapPublic><QualityPage /></WrapPublic>} />
                <Route path="/ingredients" element={<WrapPublic><IngredientsPage /></WrapPublic>} />
                <Route path="/journal" element={<WrapPublic><JournalPage /></WrapPublic>} />
                <Route path="/journal/:slug" element={<WrapPublic><JournalDetailPage /></WrapPublic>} />
                <Route path="/promotions" element={<WrapPublic><PromotionsPage /></WrapPublic>} />
                <Route path="/gift" element={<WrapPublic><GiftPage /></WrapPublic>} />
                <Route path="/distributors" element={<WrapPublic><DistributorsPage /></WrapPublic>} />
                <Route path="/stores" element={<WrapPublic><StoresPage /></WrapPublic>} />
                <Route path="/contact" element={<WrapPublic><ContactPage /></WrapPublic>} />
                <Route path="/search" element={<WrapPublic><SearchPage /></WrapPublic>} />
                <Route path="/cart" element={<WrapPublic><CartPage /></WrapPublic>} />
                <Route path="/checkout" element={<WrapPublic><CheckoutPage /></WrapPublic>} />
                <Route path="/order-tracking" element={<WrapPublic><OrderTrackingPage /></WrapPublic>} />
                <Route path="/account" element={<WrapPublic><AccountPage /></WrapPublic>} />
                <Route path="/wishlist" element={<WrapPublic><WishlistPage /></WrapPublic>} />
                <Route path="/faq" element={<WrapPublic><FaqPage /></WrapPublic>} />
                <Route path="/privacy" element={<WrapPublic><PolicyPage slug="privacy" /></WrapPublic>} />
                <Route path="/terms" element={<WrapPublic><PolicyPage slug="terms" /></WrapPublic>} />
                <Route path="/shipping" element={<WrapPublic><PolicyPage slug="shipping" /></WrapPublic>} />
                <Route path="/returns" element={<WrapPublic><PolicyPage slug="returns" /></WrapPublic>} />
                <Route path="/payment-policy" element={<WrapPublic><PolicyPage slug="payment-policy" /></WrapPublic>} />

                {/* Admin Dashboard & CMS */}
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={<RouteLoader />}>
                      <AdminDashboardPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/*"
                  element={
                    <Suspense fallback={<RouteLoader />}>
                      <AdminDashboardPage />
                    </Suspense>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <ToastStack />
            </BrowserRouter>
          </StoreProvider>
        </I18nProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
