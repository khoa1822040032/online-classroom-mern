import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import api from "../../api/axios";

// Chuyển Date sang định dạng datetime-local
const toDateTimeLocal = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

function TeacherAssignments() {
  const { id } = useParams();

  // Dữ liệu khóa học và bài tập
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);

  // Trạng thái giao diện
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Dữ liệu Form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [maxScore, setMaxScore] = useState(10);

  // ID bài tập đang chỉnh sửa
  const [editingId, setEditingId] = useState(null);

  // =====================================
  // 1. LẤY DANH SÁCH BÀI TẬP
  // =====================================

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/assignments/courses/${id}/teacher`
      );

      setCourse(response.data.course);

      setAssignments(
        response.data.assignments || []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách bài tập."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [id]);

  // =====================================
  // 2. XÓA DỮ LIỆU FORM
  // =====================================

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setMaxScore(10);
    setEditingId(null);
  };

  // =====================================
  // 3. TẠO / CẬP NHẬT BÀI TẬP
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Vui lòng nhập tiêu đề bài tập.");
      return;
    }

    if (!description.trim()) {
      setError("Vui lòng nhập nội dung bài tập.");
      return;
    }

    if (!dueDate) {
      setError("Vui lòng chọn hạn nộp.");
      return;
    }

    const score = Number(maxScore);

    if (
      !Number.isFinite(score) ||
      score < 1 ||
      score > 100
    ) {
      setError("Điểm tối đa phải từ 1 đến 100.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      dueDate: new Date(dueDate).toISOString(),
      maxScore: score,
    };

    try {
      setSaving(true);

      let response;

      if (editingId) {
        // Cập nhật bài tập
        response = await api.put(
          `/assignments/${editingId}`,
          payload
        );

        setSuccess("Cập nhật bài tập thành công!");

      } else {
        // Tạo bài tập mới
        response = await api.post(
          `/assignments/courses/${id}`,
          payload
        );

        setSuccess("Tạo bài tập thành công!");
      }

      resetForm();

      await fetchAssignments();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể lưu bài tập."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // 4. CHỌN BÀI TẬP ĐỂ CHỈNH SỬA
  // =====================================

  const handleEdit = (assignment) => {
    setEditingId(assignment._id);

    setTitle(assignment.title);
    setDescription(assignment.description);

    setDueDate(
      toDateTimeLocal(assignment.dueDate)
    );

    setMaxScore(assignment.maxScore);

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // 5. XÓA BÀI TẬP
  // =====================================

  const handleDelete = async (assignment) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa bài tập "${assignment.title}" không?\n\nLưu ý: Các bài nộp của sinh viên thuộc bài tập này cũng sẽ bị xóa.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(assignment._id);

      setError("");
      setSuccess("");

      await api.delete(
        `/assignments/${assignment._id}`
      );

      setSuccess("Xóa bài tập thành công!");

      if (editingId === assignment._id) {
        resetForm();
      }

      await fetchAssignments();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể xóa bài tập."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================
  // 6. KIỂM TRA HẠN NỘP
  // =====================================

  const isOverdue = (date) => {
    return new Date(date).getTime() < Date.now();
  };

  // =====================================
  // 7. LOADING
  // =====================================

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Đang tải danh sách bài tập...
      </div>
    );
  }

  // =====================================
  // 8. GIAO DIỆN
  // =====================================

  if (!course) {
    return (
      <div className="container py-4">

        <div className="alert alert-danger">
          {error || "Không tìm thấy khóa học."}
        </div>

        <Link
          to="/teacher/courses"
          className="btn btn-primary"
        >
          Quay lại khóa học
        </Link>

      </div>
    );
  }

  return (
    <div className="container py-4">

      {/* HEADER */}

      <div className="mb-4">

        <Link
          to="/teacher/courses"
          className="text-decoration-none"
        >
          ← Quay lại khóa học
        </Link>

        <h2 className="fw-bold mt-3">
          Quản lý bài tập
        </h2>

        <h5 className="text-primary">
          {course.title}
        </h5>

        <p className="text-secondary">
          Tạo và quản lý bài tập dành cho sinh viên.
        </p>

      </div>

      {/* THÔNG BÁO */}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {/* FORM TẠO BÀI TẬP */}

      <div className="card border-0 shadow-sm mb-5">

        <div className="card-header bg-white py-3">

          <h5 className="fw-bold mb-0">
            {editingId
              ? "Chỉnh sửa bài tập"
              : "Tạo bài tập mới"}
          </h5>

        </div>

        <div className="card-body p-4">

          <form onSubmit={handleSubmit}>

            {/* TIÊU ĐỀ */}

            <div className="mb-3">

              <label className="form-label fw-semibold">
                Tiêu đề bài tập
              </label>

              <input
                type="text"
                className="form-control"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="Ví dụ: ReactJS - Bài tập chương 1"
                maxLength={150}
              />

            </div>

            {/* MÔ TẢ */}

            <div className="mb-3">

              <label className="form-label fw-semibold">
                Nội dung đề bài
              </label>

              <textarea
                className="form-control"
                rows="5"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Nhập nội dung và yêu cầu của bài tập..."
              />

            </div>

            {/* HẠN NỘP VÀ ĐIỂM */}

            <div className="row">

              <div className="col-md-6 mb-3">

                <label className="form-label fw-semibold">
                  Hạn nộp bài
                </label>

                <input
                  type="datetime-local"
                  className="form-control"
                  value={dueDate}
                  onChange={(e) =>
                    setDueDate(e.target.value)
                  }
                />

              </div>

              <div className="col-md-6 mb-3">

                <label className="form-label fw-semibold">
                  Điểm tối đa
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="1"
                  max="100"
                  value={maxScore}
                  onChange={(e) =>
                    setMaxScore(e.target.value)
                  }
                />

              </div>

            </div>

            {/* BUTTON */}

            <div className="d-flex gap-2 flex-wrap">

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Đang lưu..."
                  : editingId
                    ? "Cập nhật bài tập"
                    : "Tạo bài tập"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                >
                  Hủy chỉnh sửa
                </button>
              )}

            </div>

          </form>

        </div>
      </div>

      {/* DANH SÁCH BÀI TẬP */}

      <div className="d-flex justify-content-between align-items-center mb-3">

        <h4 className="fw-bold mb-0">
          Danh sách bài tập
        </h4>

        <span className="badge bg-primary">
          {assignments.length} bài tập
        </span>

      </div>

      {assignments.length === 0 ? (

        <div className="alert alert-info">
          Khóa học chưa có bài tập nào.
          Hãy tạo bài tập đầu tiên.
        </div>

      ) : (

        <div className="row g-3">

          {assignments.map((assignment, index) => (

            <div
              className="col-12"
              key={assignment._id}
            >

              <div className="card border-0 shadow-sm">

                <div className="card-body p-4">

                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">

                    <div className="flex-grow-1">

                      <div className="d-flex gap-2 align-items-center mb-2 flex-wrap">

                        <span className="badge bg-primary">
                          Bài tập {index + 1}
                        </span>

                        <span
                          className={`badge ${
                            isOverdue(assignment.dueDate)
                              ? "bg-danger"
                              : "bg-success"
                          }`}
                        >
                          {isOverdue(assignment.dueDate)
                            ? "Đã hết hạn"
                            : "Đang mở"}
                        </span>

                      </div>

                      <h5 className="fw-bold">
                        {assignment.title}
                      </h5>

                      <p className="text-secondary">
                        {assignment.description}
                      </p>

                      <div className="small text-secondary">

                        <p className="mb-1">
                          <strong>Hạn nộp:</strong>{" "}
                          {new Date(
                            assignment.dueDate
                          ).toLocaleString("vi-VN")}
                        </p>

                        <p className="mb-0">
                          <strong>Điểm tối đa:</strong>{" "}
                          {assignment.maxScore} điểm
                        </p>

                      </div>

                    </div>

                    {/* CÁC NÚT */}

                    <div className="d-flex gap-2 flex-wrap">

  <Link
    to={`/teacher/assignments/${assignment._id}/submissions`}
    className="btn btn-sm btn-success"
  >
    Xem bài nộp
  </Link>

  <button
    className="btn btn-sm btn-outline-primary"
    onClick={() =>
      handleEdit(assignment)
    }
  >
    Chỉnh sửa
  </button>

  <button
    className="btn btn-sm btn-outline-danger"
    onClick={() =>
      handleDelete(assignment)
    }
  >
    Xóa
  </button>

</div>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default TeacherAssignments;