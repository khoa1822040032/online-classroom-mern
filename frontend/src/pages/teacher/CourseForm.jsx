import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../../api/axios";

function CourseForm() {
  const navigate = useNavigate();

  const { id } = useParams();

  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    thumbnail: "",
  });

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Tải danh mục và dữ liệu khóa học nếu đang chỉnh sửa
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const categoryResponse = await api.get(
          "/categories"
        );

        setCategories(categoryResponse.data.categories);

        if (isEditing) {
          const courseResponse = await api.get(
            `/courses/my/${id}`
          );

          const course = courseResponse.data.course;

          setForm({
            title: course.title,
            description: course.description,
            category:
              course.category?._id || course.category,
            thumbnail: course.thumbnail || "",
          });
        }

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Không thể tải dữ liệu."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEditing]);

  // Xử lý thay đổi dữ liệu
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Gửi dữ liệu đến Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      if (isEditing) {

        await api.put(`/courses/${id}`, form);

        alert("Cập nhật khóa học thành công.");

      } else {

        await api.post("/courses", form);

        alert("Tạo khóa học thành công.");
      }

      navigate("/teacher/courses");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể lưu khóa học."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="container py-4">

      <div className="mb-4">
        <Link
          to="/teacher/courses"
          className="text-decoration-none"
        >
          ← Quay lại danh sách khóa học
        </Link>

        <h2 className="fw-bold mt-3">
          {isEditing
            ? "Chỉnh sửa khóa học"
            : "Tạo khóa học mới"}
        </h2>
      </div>

      <div className="card border-0 shadow-sm">

        <div className="card-body p-4">

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">

              <label className="form-label fw-semibold">
                Tên khóa học
              </label>

              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="Ví dụ: JavaScript cơ bản"
                value={form.title}
                onChange={handleChange}
                maxLength={120}
                required
              />

            </div>

            <div className="mb-3">

              <label className="form-label fw-semibold">
                Mô tả khóa học
              </label>

              <textarea
                name="description"
                className="form-control"
                rows="5"
                placeholder="Nhập nội dung giới thiệu khóa học..."
                value={form.description}
                onChange={handleChange}
                required
              />

            </div>

            <div className="mb-3">

              <label className="form-label fw-semibold">
                Danh mục
              </label>

              <select
                name="category"
                className="form-select"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">
                  -- Chọn danh mục --
                </option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

              {categories.length === 0 && (
                <div className="form-text text-danger">
                  Chưa có danh mục hoạt động. Hãy liên hệ Admin.
                </div>
              )}

            </div>

            <div className="mb-4">

              <label className="form-label fw-semibold">
                Ảnh đại diện (URL)
              </label>

              <input
                type="url"
                name="thumbnail"
                className="form-control"
                placeholder="https://example.com/image.jpg"
                value={form.thumbnail}
                onChange={handleChange}
              />

              <div className="form-text">
                Hiện tại dùng đường dẫn ảnh. Upload ảnh trực tiếp sẽ được bổ sung sau.
              </div>

            </div>

            <div className="d-flex gap-2">

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || categories.length === 0}
              >
                {saving
                  ? "Đang lưu..."
                  : isEditing
                    ? "Lưu thay đổi"
                    : "Tạo khóa học"}
              </button>

              <Link
                to="/teacher/courses"
                className="btn btn-outline-secondary"
              >
                Hủy
              </Link>

            </div>

          </form>

        </div>
      </div>

    </div>
  );
}

export default CourseForm;