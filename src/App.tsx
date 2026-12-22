import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nProvider } from '@/src/context/I18nContext';
import { StoreProvider } from '@/src/context/StoreContext';
import { ErrorBoundary } from '@/src/components/ui/ErrorBoundary';
import { ToastStack } from '@/src/components/ui/ToastStack';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { HomePage } from '@/src/pages/HomePage';
import { ShopPage } from '@/src/pages/ShopPage';
import { ProductDetailPage } from '@/src/pages/ProductDetailPage';
import { AboutPage, IngredientsPage, QualityPage } from '@/src/pages/AboutAndQualityPages';
import {
  FaqPage,
  GiftPage,
  JournalDetailPage,
  JournalPage,
  PromotionsPage,
  SearchPage,
  StoresPage,
  WishlistPage,
} from '@/src/pages/JournalAndContentPages';
import { ContactPage, DistributorsPage, PolicyPage } from '@/src/pages/DistributorAndContactPages';
import { AccountPage, CartPage, CheckoutPage, OrderTrackingPage } from '@/src/pages/EcommercePages';
import { AdminDashboardPage } from '@/src/pages/admin/AdminDashboardPage';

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
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const WrapPublic: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PublicLayout>{children}</PublicLayout>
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
                <Route path="/" element={<WrapPublic><HomePage /></WrapPublic>} />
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
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/*" element={<AdminDashboardPage />} />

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
