import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import api from "../../api/axios";

function StudentCourseMaterials() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [enrollment, setEnrollment] = useState(null);

  const [completedMaterials, setCompletedMaterials] = useState([]);
  const [progress, setProgress] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [downloadingId, setDownloadingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  // =====================================
  // 1. LẤY DANH SÁCH TÀI LIỆU
  // =====================================

  useEffect(() => {
    let isMounted = true;

    const fetchLearningData = async () => {
      try {
        setLoading(true);
        setError("");

        // Gọi đồng thời hai API
        const [
          materialsResponse,
          enrollmentsResponse,
        ] = await Promise.all([
          api.get(`/courses/${id}/materials`),
          api.get("/enrollments/my"),
        ]);

        if (!isMounted) return;

        const courseData = materialsResponse.data;

        const enrollmentList =
          enrollmentsResponse.data.enrollments || [];

        // Tìm bản ghi ghi danh của khóa học hiện tại
        const currentEnrollment = enrollmentList.find(
          (item) => {
            const courseId =
              item.course?._id || item.course;

            return String(courseId) === String(id);
          }
        );

        if (!currentEnrollment) {
          throw new Error(
            "Bạn chưa ghi danh khóa học này."
          );
        }

        setCourse(courseData.course);

        setMaterials(
          Array.isArray(courseData.materials)
            ? courseData.materials
            : []
        );

        setEnrollment(currentEnrollment);

        // Lấy danh sách tài liệu đã hoàn thành
        setCompletedMaterials(
          (currentEnrollment.completedMaterials || [])
            .map((item) => String(item))
        );

        setProgress(
          Number(
            courseData.progress ??
            currentEnrollment.progress ??
            0
          )
        );

      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
          err.message ||
          "Không thể tải nội dung khóa học."
        );

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLearningData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // =====================================
  // 2. TẢI FILE PDF
  // =====================================

  const handleDownloadPdf = async (material) => {
    try {
      setError("");
      setDownloadingId(material._id);

      const response = await api.get(
        `/courses/${id}/materials/${material._id}/file`,
        {
          responseType: "blob",
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        {
          type: "application/pdf",
        }
      );

      const blobUrl = window.URL.createObjectURL(
        pdfBlob
      );

      const link = document.createElement("a");

      link.href = blobUrl;

      link.download =
        `${material.title || "tai-lieu"}.pdf`;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải tài liệu PDF."
      );

    } finally {
      setDownloadingId(null);
    }
  };

  // =====================================
  // 3. ĐÁNH DẤU TÀI LIỆU HOÀN THÀNH
  // =====================================

  const handleCompleteMaterial = async (material) => {
    if (!enrollment) {
      setError("Không tìm thấy thông tin ghi danh.");
      return;
    }

    const materialId = String(material._id);

    if (
  completedMaterials.includes(materialId) ||
  enrollment.status === "completed"
) {
  return;
}

    try {
      setError("");
      setSuccess("");

      setCompletingId(materialId);

      const response = await api.patch(
        `/enrollments/${enrollment._id}/materials/${material._id}/complete`
      );

      const newProgress = Number(
        response.data.progress ?? progress
      );

      // Cập nhật tài liệu đã hoàn thành
      setCompletedMaterials((previous) => [
        ...previous,
        materialId,
      ]);

      // Cập nhật tiến độ
      setProgress(newProgress);

      setEnrollment((previous) => ({
        ...previous,
        progress: newProgress,
        status:
          response.data.status || previous.status,
      }));

      setSuccess(
        response.data.message ||
        "Đã cập nhật tiến độ học tập."
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể cập nhật tiến độ."
      );

    } finally {
      setCompletingId(null);
    }
  };

  // =====================================
  // 4. TÊN LOẠI TÀI LIỆU
  // =====================================

  const getMaterialType = (type) => {
    const types = {
      pdf: "Tài liệu PDF",
      video: "Video bài giảng",
      link: "Liên kết tham khảo",
      reading: "Bài đọc",
    };

    return types[type] || type;
  };

  // =====================================
  // 5. LOADING
  // =====================================

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Đang tải nội dung khóa học...
      </div>
    );
  }

  // =====================================
  // 6. KHÔNG CÓ QUYỀN TRUY CẬP
  // =====================================

  if (!course) {
    return (
      <div className="container py-5">

        <div className="alert alert-danger">
          {error || "Không thể truy cập khóa học."}
        </div>

        <Link
          to="/student/courses"
          className="btn btn-primary me-2"
        >
          Khám phá khóa học
        </Link>

        <Link
          to="/student/my-learning"
          className="btn btn-outline-secondary"
        >
          Khóa học của tôi
        </Link>

      </div>
    );
  }

  // =====================================
  // 7. GIAO DIỆN CHÍNH
  // =====================================

  return (
    <div className="container py-4">

      {/* HEADER */}

      <div className="mb-4">

        <Link
          to="/student/my-learning"
          className="text-decoration-none"
        >
          ← Quay lại khóa học của tôi
        </Link>

        <h2 className="fw-bold mt-3">
          {course.title}
        </h2>

        <p className="text-secondary">
          {course.description}
        </p>

      </div>

      {/* TIẾN ĐỘ HỌC TẬP */}

      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body">

          <div className="d-flex justify-content-between mb-2">

            <h5 className="fw-bold mb-0">
              Tiến độ học tập
            </h5>

            <strong className="text-success">
              {progress}%
            </strong>

          </div>

          <div
            className="progress"
            style={{ height: "12px" }}
          >

            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{
                width: `${progress}%`,
              }}
              aria-valuenow={progress}
              aria-valuemin="0"
              aria-valuemax="100"
            />

          </div>

          <div className="small text-secondary mt-2">

            {completedMaterials.length} / {materials.length}
            {" "}tài liệu đã hoàn thành.

          </div>

        </div>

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

      {/* DANH SÁCH TÀI LIỆU */}

      <div className="d-flex justify-content-between align-items-center mb-3">

        <h4 className="fw-bold mb-0">
          Nội dung học tập
        </h4>

        <span className="badge bg-primary">
          {materials.length} tài liệu
        </span>

      </div>

      {materials.length === 0 ? (

        <div className="alert alert-info">
          Giảng viên chưa đăng tải tài liệu.
        </div>

      ) : (

        <div className="row g-3">

          {materials.map((material, index) => {

            const isCompleted =
              completedMaterials.includes(
                String(material._id)
              );

            return (

              <div
                className="col-12"
                key={material._id}
              >

                <div className="card border-0 shadow-sm">

                  <div className="card-body">

                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">

                      {/* THÔNG TIN TÀI LIỆU */}

                      <div className="flex-grow-1">

                        <div className="d-flex gap-2 align-items-center flex-wrap mb-2">

                          <span className="badge bg-secondary">
                            {getMaterialType(material.type)}
                          </span>

                          <span className="small text-secondary">
                            Bài học {index + 1}
                          </span>

                          {isCompleted && (
                            <span className="badge bg-success">
                              Đã hoàn thành
                            </span>
                          )}

                        </div>

                        <h5 className="fw-bold">
                          {material.title}
                        </h5>

                        {material.description && (
                          <p className="text-secondary">
                            {material.description}
                          </p>
                        )}

                        {/* NỘI DUNG BÀI ĐỌC */}

                        {material.type === "reading" && (

                          <div
                            className="p-3 bg-light rounded"
                            style={{
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {material.content}
                          </div>

                        )}

                        {/* VIDEO */}

                        {material.type === "video" && (

                          <a
                            href={material.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-decoration-none"
                          >
                            Xem video bài giảng ↗
                          </a>

                        )}

                        {/* LINK */}

                        {material.type === "link" && (

                          <a
                            href={material.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-decoration-none"
                          >
                            Mở tài liệu tham khảo ↗
                          </a>

                        )}

                      </div>

                      {/* CÁC NÚT THAO TÁC */}

                      <div className="d-flex gap-2 flex-wrap">

                        {material.type === "pdf" && (

                          <button
                            className="btn btn-outline-primary"
                            disabled={
                              downloadingId === material._id
                            }
                            onClick={() =>
                              handleDownloadPdf(material)
                            }
                          >
                            {downloadingId === material._id
                              ? "Đang tải..."
                              : "Tải PDF"}
                          </button>

                        )}

                        <button
  className="btn btn-success"
  disabled={
    isCompleted ||
    enrollment?.status === "completed" ||
    completingId === material._id
  }
  onClick={() =>
    handleCompleteMaterial(material)
  }
>
                          {isCompleted ||
 enrollment?.status === "completed"
  ? "Đã hoàn thành"
  : completingId === material._id
    ? "Đang cập nhật..."
    : "Đánh dấu hoàn thành"}
                        </button>

                      </div>

                    </div>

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

export default StudentCourseMaterials;