import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";

import AboutUs from './components/AboutUs';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import { ThemeProvider } from './components/theme-provider';
import { SignupForm } from './components/sign-up';
import { LoginForm } from './components/login-form';
import ForgotPassword from './components/forgot-password';
import Profile from './components/Profile';
import Announcements from './components/Announcements';
import NotFound from './components/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
    <BrowserRouter>
      <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<SignupForm />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<NotFound />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/userDashboard" element={ <UserDashboard /> } />
        <Route path="/aboutUs" element={<AboutUs />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/announcements" element={<Announcements />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/adminDashboard" element={<AdminDashboard />} />
      </Route>
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
