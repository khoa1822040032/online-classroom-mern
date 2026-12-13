import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import api from "../../api/axios";

function CourseStudents() {
  const { id } = useParams();

  const [students, setStudents] = useState([]);
  const [course, setCourse] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/enrollments/course/${id}`
      );

      setCourse(response.data.course);

      setStudents(response.data.enrollments);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách học viên."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [id]);

  return (
    <div className="container py-4">

      <Link
        to="/teacher/courses"
        className="text-decoration-none"
      >
        ← Quay lại khóa học
      </Link>

      <div className="mt-3 mb-4">

        <h2 className="fw-bold">
          Danh sách học viên
        </h2>

        {course && (
          <p className="text-secondary">
            Khóa học: {course.title}
          </p>
        )}

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (

        <div className="text-center py-5">
          Đang tải học viên...
        </div>

      ) : students.length === 0 ? (

        <div className="alert alert-info">
          Chưa có sinh viên nào ghi danh khóa học.
        </div>

      ) : (

        <div className="card border-0 shadow-sm">

          <div className="card-body">

            <div className="d-flex justify-content-between mb-3">

              <h5 className="fw-bold">
                Học viên đã ghi danh
              </h5>

              <span className="badge bg-primary">
                {students.length} học viên
              </span>

            </div>

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Họ và tên</th>
                    <th>Email</th>
                    <th>Tiến độ</th>
                    <th>Trạng thái</th>
                    <th>Ngày ghi danh</th>
                  </tr>
                </thead>

                <tbody>

                  {students.map((item, index) => (

                    <tr key={item._id}>

                      <td>{index + 1}</td>

                      <td className="fw-semibold">
                        {item.student?.name}
                      </td>

                      <td>
                        {item.student?.email}
                      </td>

                      <td>
                        <div className="d-flex align-items-center gap-2">

                          <div
                            className="progress flex-grow-1"
                            style={{ height: "8px", minWidth: "65px" }}
                          >

                            <div
                              className="progress-bar bg-success"
                              style={{
                                width: `${item.progress}%`,
                              }}
                            />

                          </div>

                          <span>
                            {item.progress}%
                          </span>

                        </div>
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            item.status === "completed"
                              ? "bg-success"
                              : "bg-primary"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          item.enrolledAt
                        ).toLocaleDateString("vi-VN")}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default CourseStudents;