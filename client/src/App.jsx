import { Navigate, Route, Routes } from "react-router-dom";
import { Home, About, Login, Signup, ForgotPassword, ResetPassword, Profile, Dashboard } from "./pages"
import { Page, Update, Board, Companies, UpdateCompany, Interviews, UpdateInterview } from "./crud"
import { AdminDashboard, UpdateUser, UserDetails } from "./admin"
import PublicLayout from "./components/PublicLayout";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Toast from "./components/Toast";

const App = () => {
  return (
    <>
    <Toast />
    <Routes>
      {/* pages anyone can open */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* pages for logged in users (sidebar layout) */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/crud" element={<Page />} />
        <Route path="/update/:id" element={<Update />} />
        <Route path="/board" element={<Board />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/companies/update/:id" element={<UpdateCompany />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/interviews/update/:id" element={<UpdateInterview />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users/:id" element={<ProtectedRoute adminOnly><UserDetails /></ProtectedRoute>} />
        <Route path="/admin/users/update/:id" element={<ProtectedRoute adminOnly><UpdateUser /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}

export default App
