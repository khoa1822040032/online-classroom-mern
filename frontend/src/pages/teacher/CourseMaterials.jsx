
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";

function CourseMaterials() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form tải PDF
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfDescription, setPdfDescription] = useState("");
  const [pdfFile, setPdfFile] = useState(null);

  // Form thêm Video, Link, Bài đọc
  const [materialType, setMaterialType] = useState("video");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialDescription, setMaterialDescription] = useState("");
  const [materialUrl, setMaterialUrl] = useState("");
  const [materialContent, setMaterialContent] = useState("");

  const getErrorMessage = (err) => {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Đã xảy ra lỗi."
    );
  };

  // Lấy thông tin khóa học và danh sách tài liệu
  const loadCourse = async () => {
    try {
      setError("");

      const response = await api.get(`/courses/my/${id}`);
      const data = response.data;

      const courseData =
        data?.course ||
        data?.data?.course ||
        data?.data ||
        data;

      if (!courseData || !courseData._id) {
        throw new Error("Không tìm thấy thông tin khóa học.");
      }

      setCourse(courseData);
      setMaterials(
        Array.isArray(courseData.materials)
          ? courseData.materials
          : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  // Tải tài liệu PDF
  const handlePdfUpload = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!pdfTitle.trim()) {
      setError("Vui lòng nhập tên tài liệu PDF.");
      return;
    }

    if (!pdfFile) {
      setError("Vui lòng chọn file PDF.");
      return;
    }

    const isPdf =
      pdfFile.type === "application/pdf" ||
      pdfFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Chỉ được tải lên file PDF.");
      return;
    }

    if (pdfFile.size > 10 * 1024 * 1024) {
      setError("Dung lượng file không được vượt quá 10 MB.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("title", pdfTitle);
      formData.append("description", pdfDescription);
      formData.append("material", pdfFile);

      await api.post(
        `/courses/${id}/materials`,
        formData
      );

      setSuccess("Tải tài liệu PDF thành công!");

      setPdfTitle("");
      setPdfDescription("");
      setPdfFile(null);

      event.target.reset();

      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  // Thêm Video, Link hoặc Bài đọc
  const handleAddMaterial = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!materialTitle.trim()) {
      setError("Vui lòng nhập tên tài liệu.");
      return;
    }

    if (
      (materialType === "video" || materialType === "link") &&
      !materialUrl.trim()
    ) {
      setError("Vui lòng nhập đường dẫn tài liệu.");
      return;
    }

    if (
      materialType === "reading" &&
      !materialContent.trim()
    ) {
      setError("Vui lòng nhập nội dung bài đọc.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: materialTitle,
        type: materialType,
        description: materialDescription,
      };

      if (materialType === "video" || materialType === "link") {
        payload.url = materialUrl;
      }

      if (materialType === "reading") {
        payload.content = materialContent;
      }

      await api.post(
        `/courses/${id}/materials/content`,
        payload
      );

      setSuccess("Thêm tài liệu thành công!");

      setMaterialTitle("");
      setMaterialDescription("");
      setMaterialUrl("");
      setMaterialContent("");

      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Xóa tài liệu
  const handleDelete = async (material) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa tài liệu "${material.title}" không?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setDeletingId(material._id);

      await api.delete(
        `/courses/${id}/materials/${material._id}`
      );

      setSuccess("Đã xóa tài liệu thành công!");

      await loadCourse();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  // Tải PDF thông qua API có xác thực
  const handleDownloadPdf = async (material) => {
    setError("");

    try {
      setDownloadingId(material._id);

      const response = await api.get(
        `/courses/${id}/materials/${material._id}/file`,
        {
          responseType: "blob",
        }
      );

      const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf",
        })
      );

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${material.title || "tai-lieu"}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Thu hồi URL sau khi trình duyệt bắt đầu tải file
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const getTypeName = (type) => {
    const names = {
      pdf: "PDF",
      video: "Video",
      link: "Liên kết",
      reading: "Bài đọc",
    };

    return names[type] || type;
  };

  if (loading) {
    return (
      <div className="container py-4">
        Đang tải thông tin khóa học...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">
          {error || "Không tìm thấy khóa học."}
        </div>

        <Link
          to="/teacher/courses"
          className="btn btn-secondary"
        >
          Quay lại khóa học của tôi
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2>Quản lý tài liệu khóa học</h2>
          <p className="text-muted mb-0">
            Khóa học: {course.title}
          </p>
        </div>

        <Link
          to="/teacher/courses"
          className="btn btn-outline-secondary"
        >
          Quay lại
        </Link>
      </div>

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

      {/* FORM TẢI PDF */}
      <div className="card shadow-sm mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            Tải tài liệu PDF
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handlePdfUpload}>
            <div className="mb-3">
              <label className="form-label">
                Tên tài liệu
              </label>

              <input
                type="text"
                className="form-control"
                value={pdfTitle}
                onChange={(e) => setPdfTitle(e.target.value)}
                placeholder="Ví dụ: Bài 1 - Giới thiệu ReactJS"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Mô tả
              </label>

              <textarea
                className="form-control"
                rows="2"
                value={pdfDescription}
                onChange={(e) =>
                  setPdfDescription(e.target.value)
                }
                placeholder="Mô tả nội dung tài liệu..."
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Chọn file PDF
              </label>

              <input
                type="file"
                className="form-control"
                accept=".pdf,application/pdf"
                onChange={(e) =>
                  setPdfFile(e.target.files?.[0] || null)
                }
              />

              <small className="text-muted">
                Chỉ nhận file PDF, tối đa 10 MB.
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={uploading}
            >
              {uploading
                ? "Đang tải lên..."
                : "Tải PDF lên"}
            </button>
          </form>
        </div>
      </div>

      {/* FORM THÊM VIDEO, LINK, BÀI ĐỌC */}
      <div className="card shadow-sm mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            Thêm tài liệu khác
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleAddMaterial}>
            <div className="mb-3">
              <label className="form-label">
                Loại tài liệu
              </label>

              <select
                className="form-select"
                value={materialType}
                onChange={(e) =>
                  setMaterialType(e.target.value)
                }
              >
                <option value="video">Video</option>
                <option value="link">Liên kết</option>
                <option value="reading">Bài đọc</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">
                Tên tài liệu
              </label>

              <input
                type="text"
                className="form-control"
                value={materialTitle}
                onChange={(e) =>
                  setMaterialTitle(e.target.value)
                }
                placeholder="Nhập tên tài liệu..."
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Mô tả
              </label>

              <textarea
                className="form-control"
                rows="2"
                value={materialDescription}
                onChange={(e) =>
                  setMaterialDescription(e.target.value)
                }
                placeholder="Mô tả tài liệu..."
              />
            </div>

            {(materialType === "video" ||
              materialType === "link") && (
              <div className="mb-3">
                <label className="form-label">
                  Đường dẫn
                </label>

                <input
                  type="url"
                  className="form-control"
                  value={materialUrl}
                  onChange={(e) =>
                    setMaterialUrl(e.target.value)
                  }
                  placeholder="https://..."
                />
              </div>
            )}

            {materialType === "reading" && (
              <div className="mb-3">
                <label className="form-label">
                  Nội dung bài đọc
                </label>

                <textarea
                  className="form-control"
                  rows="6"
                  value={materialContent}
                  onChange={(e) =>
                    setMaterialContent(e.target.value)
                  }
                  placeholder="Nhập nội dung bài đọc..."
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-success"
              disabled={submitting}
            >
              {submitting
                ? "Đang xử lý..."
                : "Thêm tài liệu"}
            </button>
          </form>
        </div>
      </div>

      {/* DANH SÁCH TÀI LIỆU */}
      <div className="card shadow-sm">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            Danh sách tài liệu
          </h5>

          <span className="badge bg-primary">
            {materials.length} tài liệu
          </span>
        </div>

        <div className="card-body">
          {materials.length === 0 ? (
            <p className="text-muted mb-0">
              Khóa học chưa có tài liệu nào.
            </p>
          ) : (
            <div className="list-group">
              {materials.map((material) => (
                <div
                  key={material._id}
                  className="list-group-item"
                >
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h6 className="mb-0">
                          {material.title}
                        </h6>

                        <span className="badge bg-secondary">
                          {getTypeName(material.type)}
                        </span>
                      </div>

                      {material.description && (
                        <p className="text-muted small mt-2 mb-1">
                          {material.description}
                        </p>
                      )}

                      {material.type === "reading" && (
                        <details className="mt-2">
                          <summary>
                            Xem nội dung bài đọc
                          </summary>

                          <div className="mt-2">
                            {material.content}
                          </div>
                        </details>
                      )}

                      {(material.type === "video" ||
                        material.type === "link") && (
                        <a
                          href={material.url}
                          target="_blank"
                          rel="noreferrer"
                          className="small"
                        >
                          Mở tài liệu
                        </a>
                      )}

                      {material.addedAt && (
                        <div className="text-muted small mt-2">
                          Ngày thêm:{" "}
                          {new Date(
                            material.addedAt
                          ).toLocaleDateString("vi-VN")}
                        </div>
                      )}
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                      {material.type === "pdf" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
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
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={
                          deletingId === material._id
                        }
                        onClick={() =>
                          handleDelete(material)
                        }
                      >
                        {deletingId === material._id
                          ? "Đang xóa..."
                          : "Xóa"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseMaterials;
