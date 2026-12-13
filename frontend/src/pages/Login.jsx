import { useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getDashboardPath } from "../utils/rolePath";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setLoading(true);

  try {
    // Đăng nhập và nhận thông tin người dùng
    const user = await login(form);

    // Chuyển đến Dashboard theo vai trò
    navigate(getDashboardPath(user.role), {
      replace: true,
    });

  } catch (error) {
    setError(
      error.response?.data?.message ||
      "Không thể kết nối đến máy chủ."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">
      <div className="card shadow border-0 auth-card">
        <div className="card-body p-4 p-md-5">

          <div className="text-center mb-4">
            <h2 className="fw-bold text-primary">
              Online Classroom
            </h2>

            <p className="text-secondary">
              Đăng nhập vào hệ thống học tập
            </p>
          </div>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label">
                Email
              </label>

              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Nhập email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Mật khẩu
              </label>

              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Nhập mật khẩu"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mt-3"
              disabled={loading}
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>

          </form>

          <div className="text-center mt-4">
            Chưa có tài khoản?
            {" "}
            <Link to="/register">
              Đăng ký ngay
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;