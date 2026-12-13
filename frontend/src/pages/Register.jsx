import { useState } from "react";
import { getDashboardPath } from "../utils/rolePath";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    if (form.password.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);

    try {
      const user = await register(form);

        navigate(getDashboardPath(user.role), {
        replace: true,
});

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Đăng ký thất bại."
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
              Tạo tài khoản học tập mới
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
                Họ và tên
              </label>

              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="Nhập họ và tên"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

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
                placeholder="Tối thiểu 8 ký tự"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Xác nhận mật khẩu
              </label>

              <input
                type="password"
                name="confirmPassword"
                className="form-control"
                placeholder="Nhập lại mật khẩu"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mt-3"
              disabled={loading}
            >
              {loading ? "Đang đăng ký..." : "Đăng ký"}
            </button>

          </form>

          <div className="text-center mt-4">
            Đã có tài khoản?
            {" "}
            <Link to="/login">
              Đăng nhập
            </Link>
          </div>

          <p className="text-center small text-secondary mt-3 mb-0">
            Tài khoản đăng ký mới mặc định có vai trò Student.
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;