import React, { useState } from 'react';
import Navbar from './components/navbar';
import Departments from './pages/departments';
import DepartmentDetails from './pages/DepartmentDetails';
import DoctorDetails from './pages/DoctorDetails';
import Home from './pages/home';
import PharmacyPage from "./pages/pharmacyPage";
import Dashboard from './pages/dashboard';
import BillingSummary from "./pages/BillingSummary";
import BillsRedirect from "./pages/BillsRedirect";
import { AuthProvider } from './components/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DoctorDashboard from './pages/DoctorDashboard';
import  SlidingLoginRegister from './components/SlidingLoginRegister'
import '@fortawesome/fontawesome-free/css/all.min.css';
import PatientAppointments from './pages/PatientAppointments';
import Test    from './pages/Test';
import AdminDashboard from '../Admin/AdminDashboard';
import About from "./pages/About";
import Contact from "./pages/Contact";
import BookAppointment from "./pages/BookAppointment"; // adjust path as needed
import DoctorAppointments from "../Doctor/DoctorAppointments"

function App() {
  const [loginPanelOpen, setLoginPanelOpen] = useState(false);
  const [loginUserType, setLoginUserType] = useState("");

  const openLoginPanel = (userType = "") => {
    setLoginUserType(userType);
    setLoginPanelOpen(true);
  };
    const closeLoginPanel = () => {
    setLoginPanelOpen(false);
  };


  return (
    <AuthProvider>
      <Router>
     <Navbar onLoginClick={openLoginPanel} />

        <SlidingLoginRegister
          isOpen={loginPanelOpen}
          onClose={closeLoginPanel}
          userType={loginUserType}  
          onLoginSuccess={() => {
            console.log("Login success");
            closeLoginPanel();
          }}
        />
     


        <div className="page-wrapper mt-4">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/departments/:id" element={<DepartmentDetails />} />
            <Route path="/doctors/:id" element={<DoctorDetails />} />
            <Route path="/pharmacy" element={<PharmacyPage />} />
            <Route path="/test" element={<Test />} />
           <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor-dashboard/:doctorId" element={<DoctorDashboard />} />
          <Route path="/admin-dashboard/:adminId" element={<AdminDashboard />} />
          <Route path="/doctor-dashboard/:doctorId/appointments" element={<DoctorAppointments />} />
            {/* Protected routes group */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard/:id" element={<Dashboard />} />
              <Route path="/dashboard/:id/pharmacy" element={<PharmacyPage />} />
              <Route path="/dashboard/:id/test" element={<Test />} />
               
              <Route path="/dashboard/:id/bills" element={<BillsRedirect />} />
              <Route path="/dashboard/:id/unpaidBills" element={<BillingSummary />} />
              <Route path="/dashboard/:id/unpaidBills/:section" element={<BillingSummary />} />
              <Route path="/dashboard/:id/paidBills" element={<BillingSummary />} />
              <Route path="/dashboard/:id/paidBills/:section" element={<BillingSummary />} />
              <Route path="/dashboard/:id/appointments" element={<PatientAppointments />} />
              <Route path="/book-appointment" element={<BookAppointment />} />




            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
export default App;
