import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AdminRoute from './components/guards/AdminRoute'
import ProtectedRoute from './components/guards/ProtectedRoute'

import HomePage from './pages/home/HomePage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import EventsPage from './pages/events/EventsPage'
import EventDetailPage from './pages/events/EventDetailPage'
import ReviewEditorPage from './pages/review/ReviewEditorPage'
import ReviewDetailPage from './pages/review/ReviewDetailPage'

import AdminPage from './pages/admin/AdminPage'
import AdminPartnersPage from './pages/admin/AdminPartnersPage'
import AdminPartnerFormPage from './pages/admin/AdminPartnerFormPage'
import AdminEventsPage from './pages/admin/AdminEventsPage'
import AdminEventFormPage from './pages/admin/AdminEventFormPage'
import WithdrawRequestsPage from './pages/admin/WithdrawRequestsPage'

import BuddyPage from './pages/buddy/BuddyPage'
import CalendarPage from './pages/calendar/CalendarPage'
import CommunityPage from './pages/community/CommunityPage'
import EventApplyPage from './pages/events/EventApplyPage'
import EventApplyCompletePage from './pages/events/EventApplyCompletePage'
import EventPaymentPage from './pages/events/EventPaymentPage'
import PaymentSuccessPage from './pages/events/PaymentSuccessPage'
import PaymentFailPage from './pages/events/PaymentFailPage'
import MyPage from './pages/mypage/MyPage'
import TermsPage from './pages/legal/TermsPage'
import PrivacyPage from './pages/legal/PrivacyPage'
import AuthCallbackPage from './pages/auth/AuthCallbackPage'
import ScrollToTop from './components/common/ScrollToTop'
import ScrollTopButton from './components/common/ScrollTopButton'
import MyApplicationsPage from './pages/mypage/MyApplicationsPage'
import WithdrawPage from './pages/mypage/WithdrawPage'

function App() {
  return (
    <>
      <ScrollToTop />
      {
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:id" element={<EventDetailPage />} />
            <Route path="events/:id/apply" element={<EventApplyPage />} />
            <Route path="events/:id/apply/complete" element={<EventApplyCompletePage />} />
            <Route path="events/:id/payment" element={<EventPaymentPage />} />

            <Route path="events/:id/payment/success" element={<PaymentSuccessPage />} />
            <Route path="events/:id/payment/fail" element={<PaymentFailPage />} />

            <Route path="community" element={<CommunityPage />} />
            <Route path="reviews/:reviewId" element={<ReviewDetailPage />} />
            <Route path="events/:eventId/reviews/write" element={<ReviewEditorPage />} />

            <Route path="mypage" element={<MyPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="privacy" element={<PrivacyPage />} />

            <Route path="auth/callback" element={<AuthCallbackPage />} />
            <Route path="mypage/applications" element={<MyApplicationsPage />} />
            <Route path="withdraw" element={<WithdrawPage />} />

            <Route
              path="buddy"
              element={
                <ProtectedRoute>
                  <BuddyPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="calendar"
              element={
                <ProtectedRoute>
                  <CalendarPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/partners"
              element={
                <AdminRoute>
                  <AdminPartnersPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/partners/new"
              element={
                <AdminRoute>
                  <AdminPartnerFormPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/partners/:id/edit"
              element={
                <AdminRoute>
                  <AdminPartnerFormPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/events"
              element={
                <AdminRoute>
                  <AdminEventsPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/events/new"
              element={
                <AdminRoute>
                  <AdminEventFormPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/events/:id/edit"
              element={
                <AdminRoute>
                  <AdminEventFormPage />
                </AdminRoute>
              }
            />
            <Route
              path="admin/withdraw-requests"
              element={
                <AdminRoute>
                  <WithdrawRequestsPage />
                </AdminRoute>
              }
            />
          </Route>
        </Routes>
      }
      <ScrollTopButton />
    </>
  )
}

export default App