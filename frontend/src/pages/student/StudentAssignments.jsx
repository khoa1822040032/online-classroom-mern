import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import api from "../../api/axios";

// ======================================
// COMPONENT HIỂN THỊ TỪNG BÀI TẬP
// ======================================

function AssignmentCard({
  assignment,
  onRefresh,
}) {
  const [answerText, setAnswerText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submission = assignment.mySubmission;

  const isGraded = submission?.status === "graded";

  const isSubmitted = Boolean(submission);

  const isOverdue =
    new Date(assignment.dueDate).getTime() < Date.now();

  // =====================================
  // NỘP BÀI
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!answerText.trim() && !selectedFile) {
      setError(
        "Vui lòng nhập nội dung hoặc chọn file bài làm."
      );
      return;
    }

    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
      setError("File không được vượt quá 10 MB.");
      return;
    }

    const formData = new FormData();

    formData.append("answerText", answerText);

    if (selectedFile) {
      formData.append("submissionFile", selectedFile);
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        `/assignments/${assignment._id}/submissions`,
        formData
      );

      setSuccess(
        response.data.message ||
        "Nộp bài thành công!"
      );

      setAnswerText("");
      setSelectedFile(null);

      const fileInput = document.getElementById(
        `submission-file-${assignment._id}`
      );

      if (fileInput) {
        fileInput.value = "";
      }

      await onRefresh();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể nộp bài."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // TẢI LẠI FILE ĐÃ NỘP
  // =====================================

  const handleDownload = async () => {
    try {
      setDownloading(true);

      const response = await api.get(
        `/assignments/submissions/${submission._id}/file`,
        {
          responseType: "blob",
        }
      );

      const blobUrl = window.URL.createObjectURL(
        response.data
      );

      const link = document.createElement("a");

      link.href = blobUrl;

      link.download = "bai-lam";

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

    } catch (err) {
      setError(
        "Không thể tải file bài đã nộp."
      );
    } finally {
      setDownloading(false);
    }
  };

  // =====================================
  // XÁC ĐỊNH TRẠNG THÁI
  // =====================================

  let statusLabel = "Chưa nộp";
  let statusColor = "bg-secondary";

  if (isGraded) {
    statusLabel = "Đã chấm điểm";
    statusColor = "bg-success";
  } else if (isSubmitted) {
    statusLabel = "Đã nộp - Chờ chấm";
    statusColor = "bg-primary";
  } else if (isOverdue) {
    statusLabel = "Đã hết hạn";
    statusColor = "bg-danger";
  }

  // =====================================
  // GIAO DIỆN
  // =====================================

  return (
    <div className="card border-0 shadow-sm mb-4">

      <div className="card-body p-4">

        {/* HEADER */}

        <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">

          <div>
            <h5 className="fw-bold">
              {assignment.title}
            </h5>

            <span className={`badge ${statusColor}`}>
              {statusLabel}
            </span>
          </div>

          <div className="text-end small text-secondary">

            <div>
              Điểm tối đa: {assignment.maxScore}
            </div>

            <div>
              Hạn nộp:{" "}
              {new Date(
                assignment.dueDate
              ).toLocaleString("vi-VN")}
            </div>

          </div>

        </div>

        {/* ĐỀ BÀI */}

        <h6 className="fw-semibold">
          Nội dung bài tập
        </h6>

        <div
          className="p-3 bg-light rounded mb-3"
          style={{
            whiteSpace: "pre-wrap",
          }}
        >
          {assignment.description}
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

        {/* BÀI ĐÃ NỘP */}

        {submission && (

          <div className="border rounded p-3 mb-3">

            <h6 className="fw-bold">
              Bài làm đã nộp
            </h6>

            <div className="small text-secondary mb-2">
              Thời gian nộp:{" "}
              {new Date(
                submission.submittedAt
              ).toLocaleString("vi-VN")}
            </div>

            {submission.answerText && (
              <div
                className="bg-light rounded p-3 mb-2"
                style={{
                  whiteSpace: "pre-wrap",
                }}
              >
                {submission.answerText}
              </div>
            )}

            {submission.fileUrl && (
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={handleDownload}
                disabled={downloading}
              >
                {downloading
                  ? "Đang tải..."
                  : "Tải file đã nộp"}
              </button>
            )}

            {/* KẾT QUẢ CHẤM */}

            {isGraded && (
              <div className="alert alert-success mt-3 mb-0">

                <h6 className="fw-bold">
                  Kết quả chấm bài
                </h6>

                <h4>
                  {submission.score} / {assignment.maxScore} điểm
                </h4>

                <p className="mb-0">
                  **Nhận xét:** {submission.feedback || "Không có nhận xét."}
                </p>

              </div>
            )}

          </div>

        )}

        {/* FORM NỘP BÀI */}

        {!isGraded && !isOverdue && (

          <form onSubmit={handleSubmit}>

            <h6 className="fw-bold">
              {isSubmitted
                ? "Nộp lại bài tập"
                : "Nộp bài tập"}
            </h6>

            <div className="mb-3">

              <label className="form-label">
                Nội dung bài làm
              </label>

              <textarea
                className="form-control"
                rows="5"
                value={answerText}
                onChange={(e) =>
                  setAnswerText(e.target.value)
                }
                placeholder="Nhập câu trả lời của bạn..."
              />

            </div>

            <div className="mb-3">

              <label className="form-label">
                Đính kèm file
              </label>

              <input
                id={`submission-file-${assignment._id}`}
                type="file"
                className="form-control"
                accept=".pdf,.doc,.docx,.txt,.zip"
                onChange={(e) =>
                  setSelectedFile(
                    e.target.files?.[0] || null
                  )
                }
              />

              <small className="text-secondary">
                PDF, DOC, DOCX, TXT, ZIP. Tối đa 10 MB.
              </small>

            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Đang nộp bài..."
                : isSubmitted
                  ? "Cập nhật bài nộp"
                  : "Nộp bài"}
            </button>

          </form>

        )}

        {isOverdue && !isSubmitted && (
          <div className="alert alert-danger mb-0">
            Đã hết hạn nộp bài. Bạn không thể nộp bài tập này.
          </div>
        )}

      </div>

    </div>
  );
}

// ======================================
// TRANG CHÍNH STUDENT ASSIGNMENTS
// ======================================

function StudentAssignments() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách bài tập
  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/assignments/courses/${id}`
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

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Đang tải bài tập...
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
          to="/student/my-learning"
          className="btn btn-primary"
        >
          Quay lại khóa học của tôi
        </Link>

      </div>
    );
  }

  return (
    <div className="container py-4">

      <Link
        to="/student/my-learning"
        className="text-decoration-none"
      >
        ← Quay lại khóa học của tôi
      </Link>

      <div className="mt-3 mb-4">

        <h2 className="fw-bold">
          Bài tập của tôi
        </h2>

        <h5 className="text-primary">
          {course.title}
        </h5>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">

        <h5 className="fw-bold mb-0">
          Danh sách bài tập
        </h5>

        <span className="badge bg-primary">
          {assignments.length} bài tập
        </span>

      </div>

      {assignments.length === 0 ? (

        <div className="alert alert-info">
          Giảng viên chưa tạo bài tập cho khóa học này.
        </div>

      ) : (

        assignments.map((assignment) => (

          <AssignmentCard
            key={assignment._id}
            assignment={assignment}
            onRefresh={fetchAssignments}
          />

        ))

      )}

    </div>
  );
}

export default StudentAssignments;