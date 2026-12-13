import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import { getDashboardPath } from "../utils/rolePath";

function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="text-center mt-5">
        Đang tải...
      </div>
    );
  }

  // Người đã đăng nhập không cần vào Login/Register
  if (user) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}

export default GuestRoute;