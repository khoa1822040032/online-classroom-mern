import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import api from "../../api/axios";

function MyCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách khóa học của giảng viên
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/my");

      setCourses(response.data.courses);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách khóa học."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Xóa khóa học
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa khóa học này?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/courses/${id}`);

      alert("Đã xóa khóa học thành công.");

      fetchCourses();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Không thể xóa khóa học."
      );
    }
  };

  // Công bố hoặc chuyển về bản nháp
  const handleToggleStatus = async (course) => {
    const newStatus =
      course.status === "published"
        ? "draft"
        : "published";

    try {
      await api.put(`/courses/${course._id}`, {
        status: newStatus,
      });

      alert(
        newStatus === "published"
          ? "Đã công bố khóa học."
          : "Đã chuyển khóa học về bản nháp."
      );

      fetchCourses();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Không thể cập nhật trạng thái."
      );
    }
  };

  return (
    <div className="container py-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

        <div>
          <h2 className="fw-bold">
            Quản lý khóa học
          </h2>

          <p className="text-secondary mb-0">
            Quản lý các khóa học do bạn tạo.
          </p>
        </div>

        <Link
          to="/teacher/courses/new"
          className="btn btn-primary"
        >
          + Tạo khóa học
        </Link>

      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="text-center py-5">
          Đang tải khóa học...
        </div>
      ) : courses.length === 0 ? (

        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">

            <h5>Bạn chưa có khóa học nào.</h5>

            <p className="text-secondary">
              Hãy tạo khóa học đầu tiên của mình.
            </p>

            <Link
              to="/teacher/courses/new"
              className="btn btn-primary"
            >
              Tạo khóa học
            </Link>

          </div>
        </div>

      ) : (

        <div className="row g-4">

          {courses.map((course) => (

            <div
              className="col-md-6 col-lg-4"
              key={course._id}
            >

              <div className="card border-0 shadow-sm h-100">

                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    className="card-img-top course-thumbnail"
                    alt={course.title}
                  />
                ) : (
                  <div className="course-placeholder">
                    <span>Online Classroom</span>
                  </div>
                )}

                <div className="card-body">

                  <div className="d-flex justify-content-between mb-2">

                    <span className="badge bg-primary">
                      {course.category?.name || "Chưa phân loại"}
                    </span>

                    <span
                      className={`badge ${
                        course.status === "published"
                          ? "bg-success"
                          : course.status === "closed"
                            ? "bg-secondary"
                            : "bg-warning text-dark"
                      }`}
                    >
                      {course.status}
                    </span>

                  </div>

                  <h5 className="fw-bold">
                    {course.title}
                  </h5>

                  <p className="text-secondary course-description">
                    {course.description}
                  </p>
<div className="d-flex gap-2 flex-wrap mb-3">

  <Link
    to={`/teacher/courses/${course._id}/students`}
    className="btn btn-sm btn-outline-success"
  >
    Học viên
  </Link>

  <Link
    to={`/teacher/courses/${course._id}/materials`}
    className="btn btn-sm btn-outline-primary"
  >
    Quản lý tài liệu
  </Link>

  <Link
    to={`/teacher/courses/${course._id}/assignments`}
    className="btn btn-sm btn-outline-warning"
  >
    Quản lý bài tập
  </Link>

</div>

                  <div className="d-flex gap-2 flex-wrap">

                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() =>
                        navigate(
                          `/teacher/courses/${course._id}/edit`
                        )
                      }
                    >
                      Chỉnh sửa
                    </button>

                    <button
                      className="btn btn-sm btn-outline-success"
                      onClick={() =>
                        handleToggleStatus(course)
                      }
                      disabled={course.status === "closed"}
                    >
                      {course.status === "published"
                        ? "Ẩn khóa học"
                        : "Công bố"}
                    </button>

                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        handleDelete(course._id)
                      }
                    >
                      Xóa
                    </button>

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

export default MyCourses;