import { useEffect, useState } from "react";

import api from "../../api/axios";

function Categories() {
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Lấy toàn bộ danh mục
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/categories/manage"
      );

      setCategories(response.data.categories);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh mục."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Nhập dữ liệu
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Thêm hoặc sửa danh mục
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      if (editingId) {

        await api.put(
          `/categories/${editingId}`,
          form
        );

        alert("Cập nhật danh mục thành công.");

      } else {

        await api.post("/categories", form);

        alert("Tạo danh mục thành công.");
      }

      setForm({
        name: "",
        description: "",
      });

      setEditingId(null);

      await fetchCategories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể lưu danh mục."
      );
    } finally {
      setSaving(false);
    }
  };

  // Chọn danh mục để chỉnh sửa
  const handleEdit = (category) => {
    setEditingId(category._id);

    setForm({
      name: category.name,
      description: category.description || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Hủy chỉnh sửa
  const handleCancel = () => {
    setEditingId(null);

    setForm({
      name: "",
      description: "",
    });
  };

  // Ngừng hoạt động danh mục
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn ngừng hoạt động danh mục này?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/categories/${id}`);

      alert("Đã ngừng hoạt động danh mục.");

      await fetchCategories();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Không thể cập nhật danh mục."
      );
    }
  };

  return (
    <div className="container py-4">

      <h2 className="fw-bold mb-2">
        Quản lý danh mục
      </h2>

      <p className="text-secondary mb-4">
        Quản lý các nhóm khóa học trên hệ thống.
      </p>

      {/* FORM */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body p-4">

          <h5 className="fw-bold mb-3">
            {editingId
              ? "Chỉnh sửa danh mục"
              : "Thêm danh mục mới"}
          </h5>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">

              <label className="form-label">
                Tên danh mục
              </label>

              <input
                type="text"
                name="name"
                className="form-control"
                value={form.name}
                onChange={handleChange}
                placeholder="Ví dụ: Lập trình Web"
                required
              />

            </div>

            <div className="mb-3">

              <label className="form-label">
                Mô tả
              </label>

              <textarea
                name="description"
                className="form-control"
                rows="3"
                value={form.description}
                onChange={handleChange}
                placeholder="Mô tả danh mục..."
              />

            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? "Đang lưu..."
                : editingId
                  ? "Cập nhật danh mục"
                  : "Thêm danh mục"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-outline-secondary ms-2"
                onClick={handleCancel}
              >
                Hủy
              </button>
            )}

          </form>

        </div>
      </div>

      {/* DANH SÁCH */}
      <div className="card border-0 shadow-sm">

        <div className="card-body p-4">

          <h5 className="fw-bold mb-3">
            Danh sách danh mục
          </h5>

          {loading ? (
            <div className="text-center py-4">
              Đang tải dữ liệu...
            </div>
          ) : categories.length === 0 ? (
            <p className="text-secondary">
              Chưa có danh mục nào.
            </p>
          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>Tên danh mục</th>
                    <th>Mô tả</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>

                  {categories.map((category) => (

                    <tr key={category._id}>

                      <td className="fw-semibold">
                        {category.name}
                      </td>

                      <td>
                        {category.description || "Chưa có mô tả"}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            category.isActive
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {category.isActive
                            ? "Đang hoạt động"
                            : "Đã ngừng"}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2">

                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(category)}
                          >
                            Sửa
                          </button>

                          {category.isActive && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                handleDelete(category._id)
                              }
                            >
                              Ngừng
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>
      </div>

    </div>
  );
}

export default Categories;