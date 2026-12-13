import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import { getDashboardPath } from "../utils/rolePath";

function ProtectedRoute({
  children,
  allowedRoles,
}) {
  const { user, loading } = useAuth();

  // Đang kiểm tra đăng nhập
  if (loading) {
    return (
      <div className="text-center mt-5">
        Đang kiểm tra đăng nhập...
      </div>
    );
  }

  // Chưa đăng nhập
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Không đủ quyền
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;