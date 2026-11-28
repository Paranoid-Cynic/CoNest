import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout.jsx'
import CustomerLayout from '../layouts/CustomerLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import WorkerLayout from '../layouts/WorkerLayout.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import AdminSectionPage from '../pages/admin/AdminSectionPage.jsx'
import CustomerDashboard from '../pages/customer/CustomerDashboard.jsx'
import About from '../pages/public/About.jsx'
import Home from '../pages/public/Home.jsx'
import AdminLogin from '../pages/public/AdminLogin.jsx'
import Login from '../pages/public/Login.jsx'
import NotFound from '../pages/public/NotFound.jsx'
import Register from '../pages/public/Register.jsx'
import WorkerRegistration from '../pages/public/WorkerRegistration.jsx'
import WorkerDashboard from '../pages/worker/WorkerDashboard.jsx'
import AddService from '../pages/worker/AddService.jsx'
import WorkerProfile from '../pages/worker/WorkerProfile.jsx'
import WorkerReviews from '../pages/worker/WorkerReviews.jsx'
import WorkerSectionPage from '../pages/worker/WorkerSectionPage.jsx'
import WorkerSettings from '../pages/worker/WorkerSettings.jsx'
import WorkerMessages from '../pages/worker/WorkerMessages.jsx'
import CustomerHomepage from '../pages/customer/CustomerHomepage.jsx'
import CustomerPortalSection from '../pages/customer/CustomerPortalSection.jsx'
import ServiceDetails from '../pages/customer/ServiceDetails.jsx'
import CustomerServiceListings from '../pages/customer/CustomerServiceListings.jsx'
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx'

const adminSections = ['users', 'workers', 'bookings', 'reviews', 'complaints', 'notifications', 'settings']
const customerSectionPaths = ['my-bookings', 'saved', 'messages', 'notifications', 'my-reviews', 'profile', 'settings']

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="AdminLogin" element={<AdminLogin />} />
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="worker-registration" element={<WorkerRegistration />} />
          <Route path="join-as-worker" element={<WorkerRegistration />} />
        </Route>
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="homepage" element={<CustomerHomepage />} />
          <Route path="homepage/services/:serviceSlug" element={<CustomerServiceListings />} />
          <Route path="service/:serviceId" element={<ServiceDetails />} />
          {customerSectionPaths.map((path) => (
            <Route key={path} path={path} element={<CustomerPortalSection />} />
          ))}
        </Route>
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route element={<CustomerLayout />} path="customer">
            <Route index element={<Navigate replace to="dashboard" />} />
            <Route element={<CustomerDashboard />} path="dashboard" />
          </Route>
        </Route>
        <Route element={<ProtectedRoute roles={['worker']} />}>
          <Route element={<WorkerLayout />} path="worker">
            <Route index element={<Navigate replace to="dashboard" />} />
            <Route element={<WorkerDashboard />} path="dashboard" />
            <Route element={<AddService />} path="add-service" />
            <Route element={<AddService />} path="add-service/:serviceId" />
            <Route element={<WorkerProfile />} path="profile" />
            <Route element={<WorkerSectionPage section="requests" />} path="requests" />
            <Route element={<WorkerMessages />} path="messages" />
            <Route element={<WorkerSectionPage section="bookings" />} path="bookings" />
            <Route element={<WorkerSectionPage section="calendar" />} path="calendar" />
            <Route element={<WorkerReviews />} path="reviews" />
            <Route element={<WorkerSectionPage section="notifications" />} path="notifications" />
            <Route element={<WorkerSettings />} path="settings" />
          </Route>
        </Route>
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<AdminLayout />} path="society-admin">
            <Route index element={<Navigate replace to="dashboard" />} />
            <Route element={<AdminDashboard />} path="dashboard" />
            {adminSections.map((section) => (
              <Route
                key={section}
                element={<AdminSectionPage section={section} />}
                path={section}
              />
            ))}
          </Route>
          <Route element={<AdminLayout />} path="admin">
            <Route index element={<Navigate replace to="dashboard" />} />
            <Route element={<AdminDashboard />} path="dashboard" />
            {adminSections.map((section) => (
              <Route
                key={section}
                element={<AdminSectionPage section={section} />}
                path={section}
              />
            ))}
          </Route>
        </Route>
        <Route element={<NotFound />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
