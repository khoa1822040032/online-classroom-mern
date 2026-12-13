import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import api from "../../api/axios";

function CourseDetail() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);

        const response = await api.get(
          `/courses/${id}`
        );

        setCourse(response.data.course);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Không thể tải thông tin khóa học."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5">
        Đang tải thông tin khóa học...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">

        <div className="alert alert-danger">
          {error}
        </div>

        <Link to="/student/courses">
          Quay lại danh sách khóa học
        </Link>

      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="container py-4">

      <Link
        to="/student/courses"
        className="text-decoration-none"
      >
        ← Quay lại khóa học
      </Link>

      <div className="card border-0 shadow-sm mt-3">

        {course.thumbnail && (
          <img
            src={course.thumbnail}
            className="course-detail-image"
            alt={course.title}
          />
        )}

        <div className="card-body p-4">

          <span className="badge bg-success mb-3">
            Đang mở
          </span>

          <h2 className="fw-bold">
            {course.title}
          </h2>

          <p className="text-secondary">
            Danh mục: {course.category?.name}
          </p>

          <p className="text-secondary">
            Giảng viên: {course.teacher?.name}
          </p>

          <hr />

          <hr />

<h5 className="fw-bold">
  Nội dung học tập
</h5>

<div className="alert alert-info mt-3">
  Tài liệu bài giảng chỉ có thể truy cập sau khi
  bạn ghi danh khóa học.

  <br />

  Sau khi ghi danh thành công, hãy truy cập
  mục Khóa học của tôi để bắt đầu học.
</div>

<Link
  to="/student/my-learning"
  className="btn btn-outline-primary"
>
  Khóa học của tôi
</Link>

          <p style={{ whiteSpace: "pre-line" }}>
            {course.description}
          </p>

          <hr />

          <h5 className="fw-bold">
            Tài liệu khóa học
          </h5>

          {course.materials?.length > 0 ? (

            <div className="list-group">

              {course.materials.map((material) => (

                <div
                  className="list-group-item"
                  key={material._id}
                >

                  <div className="fw-semibold">
                    {material.title}
                  </div>

                  <div className="small text-secondary">
                    Loại: {material.type}
                  </div>

                </div>

              ))}

            </div>

          ) : (

            <p className="text-secondary">
              Giảng viên chưa đăng tải tài liệu.
            </p>

          )}

          <div className="alert alert-info mt-4 mb-0">
            Chức năng ghi danh khóa học sẽ được triển khai ở Giai đoạn 5.
          </div>

        </div>
      </div>

    </div>
  );
}

export default CourseDetail;