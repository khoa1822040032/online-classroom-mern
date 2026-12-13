import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import api from "../../api/axios";

// ======================================
// COMPONENT HIỂN THỊ TỪNG BÀI NỘP
// ======================================

function SubmissionCard({
  submission,
  maxScore,
  onGraded,
}) {
  const [score, setScore] = useState(
    submission.score ?? ""
  );

  const [feedback, setFeedback] = useState(
    submission.feedback || ""
  );

  const [grading, setGrading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isGraded = submission.status === "graded";

  // =====================================
  // 1. TẢI FILE BÀI LÀM
  // =====================================

  const handleDownload = async () => {
    try {
      setDownloading(true);
      setError("");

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
      link.download = "bai-lam-sinh-vien";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải file bài làm."
      );

    } finally {
      setDownloading(false);
    }
  };

  // =====================================
  // 2. CHẤM ĐIỂM
  // =====================================

  const handleGrade = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (score === "") {
      setError("Vui lòng nhập điểm.");
      return;
    }

    const parsedScore = Number(score);

    if (
      !Number.isFinite(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > maxScore
    ) {
      setError(
        `Điểm phải nằm trong khoảng 0 đến ${maxScore}.`
      );
      return;
    }

    try {
      setGrading(true);

      const response = await api.put(
        `/assignments/submissions/${submission._id}/grade`,
        {
          score: parsedScore,
          feedback: feedback.trim(),
        }
      );

      setSuccess(
        response.data.message ||
        "Chấm điểm thành công."
      );

      // Tải lại danh sách bài nộp
      await onGraded();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể chấm điểm bài này."
      );

    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm mb-4">

      <div className="card-body p-4">

        {/* THÔNG TIN SINH VIÊN */}

        <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">

          <div>

            <h5 className="fw-bold mb-1">
              {submission.student?.name ||
                "Sinh viên"}
            </h5>

            <p className="text-secondary mb-0">
              {submission.student?.email}
            </p>

          </div>

          <div className="text-end">

            <span
              className={`badge ${
                isGraded
                  ? "bg-success"
                  : "bg-warning text-dark"
              }`}
            >
              {isGraded
                ? "Đã chấm"
                : "Chờ chấm"}
            </span>

            <div className="small text-secondary mt-2">
              Nộp lúc:{" "}
              {new Date(
                submission.submittedAt
              ).toLocaleString("vi-VN")}
            </div>

          </div>

        </div>

        <hr />

        {/* NỘI DUNG BÀI LÀM */}

        <h6 className="fw-bold">
          Nội dung bài làm
        </h6>

        {submission.answerText ? (

          <div
            className="p-3 bg-light rounded mb-3"
            style={{
              whiteSpace: "pre-wrap",
            }}
          >
            {submission.answerText}
          </div>

        ) : (

          <p className="text-secondary">
            Sinh viên không nộp nội dung văn bản.
          </p>

        )}

        {/* FILE ĐÍNH KÈM */}

        {submission.fileUrl && (

          <div className="mb-3">

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading
                ? "Đang tải..."
                : "Tải file bài làm"}
            </button>

          </div>

        )}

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

        {/* FORM CHẤM ĐIỂM */}

        <form onSubmit={handleGrade}>

          <h6 className="fw-bold">
            {isGraded
              ? "Cập nhật điểm và nhận xét"
              : "Chấm điểm bài làm"}
          </h6>

          <div className="mb-3">

            <label className="form-label">
              Điểm số (Tối đa {maxScore})
            </label>

            <input
              type="number"
              className="form-control"
              min="0"
              max={maxScore}
              step="0.25"
              value={score}
              onChange={(e) =>
                setScore(e.target.value)
              }
              placeholder="Nhập điểm..."
            />

          </div>

          <div className="mb-3">

            <label className="form-label">
              Nhận xét của giảng viên
            </label>

            <textarea
              className="form-control"
              rows="3"
              value={feedback}
              onChange={(e) =>
                setFeedback(e.target.value)
              }
              placeholder="Nhập nhận xét về bài làm của sinh viên..."
            />

          </div>

          <button
            type="submit"
            className="btn btn-success"
            disabled={grading}
          >
            {grading
              ? "Đang lưu..."
              : isGraded
                ? "Cập nhật kết quả"
                : "Hoàn tất chấm điểm"}
          </button>

        </form>

      </div>

    </div>
  );
}

// ======================================
// TRANG CHÍNH TEACHER SUBMISSIONS
// ======================================

function TeacherSubmissions() {
  const { assignmentId } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [course, setCourse] = useState(null);

  const [submissions, setSubmissions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LẤY DANH SÁCH BÀI NỘP
  // =====================================

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/assignments/${assignmentId}/submissions`
      );

      setAssignment(response.data.assignment);
      setCourse(response.data.course);

      setSubmissions(
        response.data.submissions || []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách bài nộp."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [assignmentId]);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Đang tải danh sách bài nộp...
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="container py-4">

        <div className="alert alert-danger">
          {error || "Không tìm thấy bài tập."}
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

  // =====================================
  // THỐNG KÊ
  // =====================================

  const gradedCount = submissions.filter(
    (item) => item.status === "graded"
  ).length;

  const pendingCount =
    submissions.length - gradedCount;

  // =====================================
  // GIAO DIỆN
  // =====================================

  return (
    <div className="container py-4">

      <Link
        to={`/teacher/courses/${assignment.course}/assignments`}
        className="text-decoration-none"
      >
        ← Quay lại quản lý bài tập
      </Link>

      {/* HEADER */}

      <div className="mt-3 mb-4">

        <h2 className="fw-bold">
          Chấm điểm bài tập
        </h2>

        <h5 className="text-primary">
          {course?.title}
        </h5>

        <p className="fw-semibold">
          {assignment.title}
        </p>

        <p className="text-secondary">
          {assignment.description}
        </p>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* THỐNG KÊ */}

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-secondary mb-1">
                Tổng bài nộp
              </p>
              <h3 className="fw-bold">
                {submissions.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-secondary mb-1">
                Chờ chấm
              </p>
              <h3 className="fw-bold text-warning">
                {pendingCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="text-secondary mb-1">
                Đã chấm
              </p>
              <h3 className="fw-bold text-success">
                {gradedCount}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* DANH SÁCH BÀI NỘP */}

      <div className="d-flex justify-content-between align-items-center mb-3">

        <h4 className="fw-bold mb-0">
          Danh sách sinh viên nộp bài
        </h4>

        <button
          className="btn btn-outline-primary btn-sm"
          onClick={fetchSubmissions}
        >
          Làm mới
        </button>

      </div>

      {submissions.length === 0 ? (

        <div className="alert alert-info">
          Chưa có sinh viên nào nộp bài tập này.
        </div>

      ) : (

        submissions.map((submission) => (

          <SubmissionCard
            key={submission._id}
            submission={submission}
            maxScore={assignment.maxScore}
            onGraded={fetchSubmissions}
          />

        ))

      )}

    </div>
  );
}

export default TeacherSubmissions;
