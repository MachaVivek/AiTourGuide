import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";

import AboutUs from './components/AboutUs';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import { ThemeProvider } from './components/theme-provider';
import { SignupForm } from './components/sign-up';
import { LoginForm } from './components/login-form';
import { OTPForm } from './components/otp-form';
import ForgotPassword from './components/forgot-password';
import Profile from './components/Profile';
import Notifications from './components/Notifications';

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
    <BrowserRouter>
      <Routes>
      <Route path="/" element={<Navigate to="/userDashboard" />} />
      <Route path="/userDashboard" element={ <UserDashboard /> } />
      <Route path="/adminDashboard" element={<AdminDashboard />} />
      <Route path="/aboutUs" element={<AboutUs />} />
      <Route path="/register" element={<SignupForm />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/otpVerification" element={<OTPForm />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
