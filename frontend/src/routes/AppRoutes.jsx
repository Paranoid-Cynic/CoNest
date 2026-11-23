import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout.jsx'
import CustomerLayout from '../layouts/CustomerLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import WorkerLayout from '../layouts/WorkerLayout.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import CustomerDashboard from '../pages/customer/CustomerDashboard.jsx'
import About from '../pages/public/About.jsx'
import Home from '../pages/public/Home.jsx'
import Login from '../pages/public/Login.jsx'
import NotFound from '../pages/public/NotFound.jsx'
import Register from '../pages/public/Register.jsx'
import Services from '../pages/public/Services.jsx'
import WorkerRegistration from '../pages/public/WorkerRegistration.jsx'
import WorkerDashboard from '../pages/worker/WorkerDashboard.jsx'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="worker-registration" element={<WorkerRegistration />} />
          <Route path="join-as-worker" element={<WorkerRegistration />} />
        </Route>
        <Route element={<CustomerLayout />} path="customer">
          <Route index element={<Navigate replace to="dashboard" />} />
          <Route element={<CustomerDashboard />} path="dashboard" />
        </Route>
        <Route element={<WorkerLayout />} path="worker">
          <Route index element={<Navigate replace to="dashboard" />} />
          <Route element={<WorkerDashboard />} path="dashboard" />
        </Route>
        <Route element={<AdminLayout />} path="society-admin">
          <Route index element={<Navigate replace to="dashboard" />} />
          <Route element={<AdminDashboard />} path="dashboard" />
        </Route>
        <Route element={<Navigate replace to="/society-admin/dashboard" />} path="admin" />
        <Route element={<NotFound />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
