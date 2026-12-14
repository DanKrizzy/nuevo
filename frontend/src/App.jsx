import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import { CompareProvider } from './context/CompareContext.jsx';
import { RecentlyViewedProvider } from './context/RecentlyViewedContext.jsx';
import LiveTranslator from './components/i18n/LiveTranslator.jsx';
import AssistantWidget from './components/assistant/AssistantWidget.jsx';
import SmoothScroll from './components/motion/SmoothScroll.jsx';
import ScrollProgress from './components/motion/ScrollProgress.jsx';
import ScrollToTop from './components/motion/ScrollToTop.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import SiteLayout from './components/layout/SiteLayout.jsx';
import AuthLayout from './components/layout/AuthLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import ProtectedRoute, { PublicOnlyRoute, RoleGate } from './components/layout/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import FullPageLoader from './components/ui/FullPageLoader.jsx';

const lazyPage = (loader) => {
  const Component = lazy(loader);
  return function LazyPage() {
    return (
      <Suspense fallback={<FullPageLoader />}>
        <Component />
      </Suspense>
    );
  };
};

const Properties = lazyPage(() => import('./pages/Properties.jsx'));
const PropertyDetails = lazyPage(() => import('./pages/PropertyDetails.jsx'));
const Discover = lazyPage(() => import('./pages/Discover.jsx'));
const Compare = lazyPage(() => import('./pages/Compare.jsx'));
const Agents = lazyPage(() => import('./pages/Agents.jsx'));
const AgentProfile = lazyPage(() => import('./pages/AgentProfile.jsx'));
const Premium = lazyPage(() => import('./pages/Premium.jsx'));
const Privacy = lazyPage(() => import('./pages/Privacy.jsx'));
const Terms = lazyPage(() => import('./pages/Terms.jsx'));
const Invest = lazyPage(() => import('./pages/Invest.jsx'));
const Kubaka = lazyPage(() => import('./pages/Kubaka.jsx'));
const About = lazyPage(() => import('./pages/About.jsx'));
const Contact = lazyPage(() => import('./pages/Contact.jsx'));
const NotFound = lazyPage(() => import('./pages/NotFound.jsx'));
const Login = lazyPage(() => import('./pages/Login.jsx'));
const Register = lazyPage(() => import('./pages/Register.jsx'));

const DashboardRedirect = lazyPage(() => import('./pages/dashboard/DashboardRedirect.jsx'));
const BuyerDashboard = lazyPage(() => import('./pages/dashboard/buyer/BuyerDashboard.jsx'));
const SavedProperties = lazyPage(() => import('./pages/dashboard/buyer/SavedProperties.jsx'));
const FavoriteAgents = lazyPage(() => import('./pages/dashboard/buyer/FavoriteAgents.jsx'));
const MyInquiries = lazyPage(() => import('./pages/dashboard/buyer/MyInquiries.jsx'));
const MyViewings = lazyPage(() => import('./pages/dashboard/buyer/MyViewings.jsx'));
const Notifications = lazyPage(() => import('./pages/dashboard/Notifications.jsx'));
const AccountSettings = lazyPage(() => import('./pages/dashboard/AccountSettings.jsx'));

const SellerDashboard = lazyPage(() => import('./pages/dashboard/seller/SellerDashboard.jsx'));
const MyProperties = lazyPage(() => import('./pages/dashboard/seller/MyProperties.jsx'));
const PropertyForm = lazyPage(() => import('./pages/dashboard/seller/PropertyForm.jsx'));
const VerificationCenter = lazyPage(() => import('./pages/dashboard/seller/VerificationCenter.jsx'));
const ReceivedInquiries = lazyPage(() => import('./pages/dashboard/seller/ReceivedInquiries.jsx'));
const ReceivedAppointments = lazyPage(() =>
  import('./pages/dashboard/seller/ReceivedAppointments.jsx')
);

const AdminDashboard = lazyPage(() => import('./pages/dashboard/admin/AdminDashboard.jsx'));
const AdminUsers = lazyPage(() => import('./pages/dashboard/admin/AdminUsers.jsx'));
const AdminProperties = lazyPage(() => import('./pages/dashboard/admin/AdminProperties.jsx'));
const AdminVerification = lazyPage(() => import('./pages/dashboard/admin/AdminVerification.jsx'));
const AdminTestimonials = lazyPage(() => import('./pages/dashboard/admin/AdminTestimonials.jsx'));
const AdminSettings = lazyPage(() => import('./pages/dashboard/admin/AdminSettings.jsx'));
const AdminModeration = lazyPage(() => import('./pages/dashboard/admin/AdminModeration.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ThemeProvider>
          <AuthProvider>
            <LanguageProvider>
              <LiveTranslator />
              <FavoritesProvider>
                <CompareProvider>
                  <RecentlyViewedProvider>
                    <SmoothScroll />
                    <ScrollProgress />
                    <ScrollToTop />
                    <ErrorBoundary silent>
                      <AssistantWidget />
                    </ErrorBoundary>
                    <ErrorBoundary>
                    <Routes>
                      <Route element={<SiteLayout />}>
                        <Route index element={<Home />} />
                        <Route path="properties" element={<Properties />} />
                        <Route path="properties/:slug" element={<PropertyDetails />} />
                        <Route path="discover" element={<Discover />} />
                        <Route path="compare" element={<Compare />} />
                        <Route path="agents" element={<Agents />} />
                        <Route path="agents/:id" element={<AgentProfile />} />
                        <Route path="premium" element={<Premium />} />
                        <Route path="privacy" element={<Privacy />} />
                        <Route path="terms" element={<Terms />} />
                        <Route path="invest" element={<Invest />} />
                        <Route path="kubaka" element={<Kubaka />} />
                        <Route path="about" element={<About />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="*" element={<NotFound />} />
                      </Route>

                      <Route element={<PublicOnlyRoute />}>
                        <Route element={<AuthLayout />}>
                          <Route path="login" element={<Login />} />
                          <Route path="register" element={<Register />} />
                        </Route>
                      </Route>

                      <Route element={<ProtectedRoute />}>
                        <Route path="dashboard" element={<DashboardLayout />}>
                          <Route index element={<DashboardRedirect />} />
                          <Route path="buyer" element={<BuyerDashboard />} />
                          <Route path="saved" element={<SavedProperties />} />
                          <Route path="favorite-agents" element={<FavoriteAgents />} />
                          <Route path="inquiries" element={<MyInquiries />} />
                          <Route path="viewings" element={<MyViewings />} />
                          <Route path="notifications" element={<Notifications />} />
                          <Route path="settings" element={<AccountSettings />} />

                          <Route path="agent" element={<RoleGate roles={['seller']} />}>
                            <Route index element={<SellerDashboard />} />
                            <Route path="properties" element={<MyProperties />} />
                            <Route path="properties/new" element={<PropertyForm />} />
                            <Route path="properties/:id/edit" element={<PropertyForm />} />
                            <Route path="verification" element={<VerificationCenter />} />
                            <Route path="inquiries" element={<ReceivedInquiries />} />
                            <Route path="appointments" element={<ReceivedAppointments />} />
                          </Route>

                          <Route path="admin" element={<RoleGate roles={['admin']} />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="users" element={<AdminUsers />} />
                            <Route path="properties" element={<AdminProperties />} />
                            <Route path="verification" element={<AdminVerification />} />
                            <Route path="moderation" element={<AdminModeration />} />
                            <Route path="testimonials" element={<AdminTestimonials />} />
                            <Route path="settings" element={<AdminSettings />} />
                          </Route>
                        </Route>
                      </Route>
                    </Routes>
                  </ErrorBoundary>
                  </RecentlyViewedProvider>
                </CompareProvider>
              </FavoritesProvider>
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
