import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import api from "../../api/axios";

function MyLearning() {
  const [enrollments, setEnrollments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách khóa học đã ghi danh
  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/enrollments/my");

      setEnrollments(response.data.enrollments);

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
    fetchEnrollments();
  }, []);

  // Hủy ghi danh
  const handleCancel = async (enrollmentId) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn hủy ghi danh khóa học này?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/enrollments/${enrollmentId}`);

      alert("Hủy ghi danh thành công.");

      fetchEnrollments();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Không thể hủy ghi danh."
      );
    }
  };

  return (
    <div className="container py-4">

      <div className="mb-4">

        <h2 className="fw-bold">
          Khóa học của tôi
        </h2>

        <p className="text-secondary">
          Theo dõi các khóa học bạn đã tham gia.
        </p>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (

        <div className="text-center py-5">
          Đang tải khóa học...
        </div>

      ) : enrollments.length === 0 ? (

        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">

            <h5>Bạn chưa tham gia khóa học nào.</h5>

            <p className="text-secondary">
              Hãy khám phá các khóa học để bắt đầu học tập.
            </p>

            <Link
              to="/student/courses"
              className="btn btn-primary"
            >
              Khám phá khóa học
            </Link>

          </div>
        </div>

      ) : (

        <div className="row g-4">

          {enrollments.map((enrollment) => {

            const course = enrollment.course;

            // Bỏ qua nếu khóa học không còn dữ liệu
            if (!course) return null;

            return (

              <div
                className="col-md-6 col-lg-4"
                key={enrollment._id}
              >

                <div className="card border-0 shadow-sm h-100">

                  {course.thumbnail ? (

                    <img
                      src={course.thumbnail}
                      className="course-thumbnail"
                      alt={course.title}
                    />

                  ) : (

                    <div className="course-placeholder">
                      Online Classroom
                    </div>

                  )}

                  <div className="card-body">

                    <span className="badge bg-primary mb-2">
                      {course.category?.name || "Khóa học"}
                    </span>

                    <h5 className="fw-bold">
                      {course.title}
                    </h5>

                    <p className="text-secondary small">
                      Giảng viên: {course.teacher?.name}
                    </p>

                    <p className="text-secondary">
                      {course.description}
                    </p>

                    {/* Tiến độ */}
                    <div className="d-flex justify-content-between mb-2">

                      <span className="small">
                        Tiến độ học tập
                      </span>

                      <strong>
                        {enrollment.progress}%
                      </strong>

                    </div>

                    <div
                      className="progress mb-3"
                      style={{ height: "10px" }}
                    >

                      <div
                        className="progress-bar bg-success"
                        style={{
                          width: `${enrollment.progress}%`,
                        }}
                      />

                    </div>

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

  <span className="badge bg-success">
    {enrollment.status === "completed"
      ? "Đã hoàn thành"
      : "Đang học"}
  </span>

  <button
    className="btn btn-sm btn-outline-danger"
    disabled={enrollment.status === "completed"}
    onClick={() =>
      handleCancel(enrollment._id)
    }
  >
    Hủy ghi danh
  </button>

</div>
<Link
  to={`/student/courses/${course._id}/assignments`}
  className="btn btn-outline-primary w-100 mt-2"
>
  Xem bài tập
</Link>
<Link
  to={`/student/courses/${course._id}/learn`}
  className="btn btn-primary w-100"
>
  {enrollment.status === "completed"
    ? "Xem lại bài học"
    : "Vào học"}
</Link>

{/* Vào học */}



                  </div>

                </div>

              </div>

            );

          })}

        </div>

      )}

    </div>
  );
}

export default MyLearning;