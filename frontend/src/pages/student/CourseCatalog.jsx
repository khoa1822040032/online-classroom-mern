import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import api from "../../api/axios";

function CourseCatalog() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy khóa học đã công bố
  const fetchCourses = async (keyword = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses", {
        params: {
          search: keyword,
        },
      });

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

  // Tìm kiếm
  const handleSearch = (e) => {
    e.preventDefault();

    fetchCourses(search);
  };
const handleEnroll = async (courseId) => {
  try {
    const response = await api.post(
      `/enrollments/${courseId}`
    );

    alert(response.data.message);

  } catch (err) {
    alert(
      err.response?.data?.message ||
      "Không thể ghi danh khóa học."
    );
  }
};
  return (
    <div className="container py-4">

      <div className="mb-4">

        <h2 className="fw-bold">
          Khám phá khóa học
        </h2>

        <p className="text-secondary">
          Tìm kiếm khóa học phù hợp với bạn.
        </p>

      </div>

      {/* SEARCH */}
      <form
        className="row g-2 mb-4"
        onSubmit={handleSearch}
      >

        <div className="col-md-9">

          <input
            type="text"
            className="form-control"
            placeholder="Nhập tên khóa học..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <div className="col-md-3">

          <button
            type="submit"
            className="btn btn-primary w-100"
          >
            Tìm kiếm
          </button>

        </div>

      </form>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          Đang tải khóa học...
        </div>
      ) : courses.length === 0 ? (

        <div className="alert alert-info">
          Không tìm thấy khóa học phù hợp.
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

                <div className="card-body d-flex flex-column">

                  <span className="badge bg-primary align-self-start mb-2">
                    {course.category?.name || "Chưa phân loại"}
                  </span>

                  <h5 className="fw-bold">
                    {course.title}
                  </h5>

                  <p className="text-secondary small">
                    Giảng viên: {course.teacher?.name || "Chưa cập nhật"}
                  </p>

                  <p className="text-secondary course-description">
                    {course.description}
                  </p>

                  <div className="d-flex gap-2 mt-auto">

  <button
    className="btn btn-outline-primary flex-fill"
    onClick={() =>
      navigate(`/student/courses/${course._id}`)
    }
  >
    Xem chi tiết
  </button>

  <button
    className="btn btn-primary flex-fill"
    onClick={() => handleEnroll(course._id)}
  >
    Ghi danh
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

export default CourseCatalog;