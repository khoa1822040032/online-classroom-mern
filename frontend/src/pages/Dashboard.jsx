import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

// ======================================
// COMPONENT THẺ THỐNG KÊ
// ======================================

function StatCard({ label, value, description, color = "primary" }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body p-3 p-md-4">

          <p className="text-secondary small mb-2">
            {label}
          </p>

          <h2 className={`fw-bold text-${color} mb-2`}>
            {value ?? "--"}
          </h2>

          <small className="text-secondary">
            {description}
          </small>

        </div>
      </div>
    </div>
  );
}

// ======================================
// DASHBOARD
// ======================================

function Dashboard() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // ======================================
  // LẤY THỐNG KÊ TỪ BACKEND
  // ======================================

  const fetchStats = useCallback(async () => {
    if (!user?.role) return;

    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await api.get("/dashboard/stats");

      setStats(response.data.stats || {});

    } catch (error) {
      setStatsError(
        error.response?.data?.message ||
        "Không thể tải dữ liệu thống kê."
      );
    } finally {
      setStatsLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ======================================
  // ĐĂNG XUẤT
  // ======================================

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // ======================================
  // THÔNG TIN DASHBOARD THEO ROLE
  // ======================================

  const dashboardInfo = {
    admin: {
      title: "Admin Dashboard",
      description: "Quản lý toàn bộ hệ thống Online Classroom.",
      action: {
        label: "Quản lý danh mục",
        path: "/admin/categories",
      },
    },

    teacher: {
      title: "Teacher Dashboard",
      description: "Quản lý khóa học và hoạt động giảng dạy.",
      action: {
        label: "Quản lý khóa học",
        path: "/teacher/courses",
      },
    },

    student: {
      title: "Student Dashboard",
      description: "Chào mừng bạn đến với hệ thống học tập.",
      action: {
        label: "Khám phá khóa học",
        path: "/student/courses",
      },
      secondaryAction: {
        label: "Khóa học của tôi",
        path: "/student/my-learning",
      },
    },
  };

  const currentDashboard =
    dashboardInfo[user?.role] || dashboardInfo.student;

  // ======================================
  // CẤU HÌNH THẺ THỐNG KÊ
  // ======================================

  const statConfig = {
    admin: [
      {
        key: "totalUsers",
        label: "Tổng người dùng",
        description: "Tất cả tài khoản",
        color: "primary",
      },
      {
        key: "totalTeachers",
        label: "Giảng viên",
        description: "Tài khoản Teacher",
        color: "info",
      },
      {
        key: "totalStudents",
        label: "Sinh viên",
        description: "Tài khoản Student",
        color: "success",
      },
      {
        key: "totalCourses",
        label: "Tổng khóa học",
        description: "Khóa học toàn hệ thống",
        color: "warning",
      },
      {
        key: "activeUsers",
        label: "Tài khoản hoạt động",
        description: "Đang được phép sử dụng",
        color: "success",
      },
      {
        key: "blockedUsers",
        label: "Tài khoản bị khóa",
        description: "Không thể đăng nhập",
        color: "danger",
      },
      {
        key: "publishedCourses",
        label: "Khóa học công khai",
        description: "Đang được công bố",
        color: "primary",
      },
      {
        key: "totalCategories",
        label: "Danh mục",
        description: "Danh mục khóa học",
        color: "info",
      },
    ],

    teacher: [
      {
        key: "totalCourses",
        label: "Khóa học của tôi",
        description: "Tổng số khóa học",
        color: "primary",
      },
      {
        key: "publishedCourses",
        label: "Khóa học công khai",
        description: "Đang được công bố",
        color: "success",
      },
      {
        key: "totalStudents",
        label: "Tổng học viên",
        description: "Sinh viên đã ghi danh",
        color: "info",
      },
      {
        key: "totalAssignments",
        label: "Tổng bài tập",
        description: "Bài tập đã tạo",
        color: "warning",
      },
      {
        key: "totalSubmissions",
        label: "Tổng bài nộp",
        description: "Bài làm sinh viên đã gửi",
        color: "primary",
      },
      {
        key: "pendingSubmissions",
        label: "Chờ chấm điểm",
        description: "Bài nộp chưa được chấm",
        color: "danger",
      },
      {
        key: "gradedSubmissions",
        label: "Đã chấm điểm",
        description: "Bài đã có kết quả",
        color: "success",
      },
      {
        key: "draftCourses",
        label: "Bản nháp",
        description: "Khóa học chưa công bố",
        color: "secondary",
      },
    ],

    student: [
      {
        key: "enrolledCourses",
        label: "Khóa học đã tham gia",
        description: "Tổng số khóa học",
        color: "primary",
      },
      {
        key: "completedCourses",
        label: "Khóa học hoàn thành",
        description: "Đã hoàn thành tất cả nội dung",
        color: "success",
      },
      {
        key: "averageProgress",
        label: "Tiến độ trung bình",
        description: "Trên tất cả khóa học",
        color: "info",
        suffix: "%",
      },
      {
        key: "totalAssignments",
        label: "Tổng bài tập",
        description: "Trong các khóa học đã tham gia",
        color: "primary",
      },
      {
        key: "pendingAssignments",
        label: "Chưa nộp",
        description: "Bài tập còn hạn",
        color: "danger",
      },
      {
        key: "submittedAssignments",
        label: "Đã nộp",
        description: "Tổng bài tập đã gửi",
        color: "warning",
      },
      {
        key: "waitingForGrade",
        label: "Chờ chấm điểm",
        description: "Đang chờ giảng viên",
        color: "info",
      },
      {
        key: "gradedAssignments",
        label: "Đã được chấm",
        description: "Bài tập đã có điểm",
        color: "success",
      },
    ],
  };

  const currentStats = statConfig[user?.role] || [];

  // ======================================
  // DANH SÁCH CHỨC NĂNG
  // ======================================

  const features =
    user?.role === "student"
      ? [
          "Khám phá khóa học",
          "Quản lý khóa học đã ghi danh",
          "Xem tài liệu học tập",
          "Nộp bài tập và xem điểm",
        ]
      : user?.role === "teacher"
        ? [
            "Tạo và quản lý khóa học",
            "Đăng tải tài liệu",
            "Tạo bài tập",
            "Quản lý học viên và chấm điểm",
          ]
        : [
            "Quản lý người dùng",
            "Quản lý giảng viên và sinh viên",
            "Quản lý danh mục khóa học",
            "Khóa và mở khóa tài khoản",
          ];

  // ======================================
  // GIAO DIỆN
  // ======================================

  return (
    <div className="container py-4">

      {/* NAVBAR */}

      <nav className="navbar bg-white shadow-sm rounded px-3 mb-4">

        <span className="navbar-brand fw-bold text-primary">
          Online Classroom
        </span>

        <div className="d-flex align-items-center gap-3">

          <span className="text-secondary">
            {user?.name}
          </span>

          <button
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            Đăng xuất
          </button>

        </div>

      </nav>

      {/* USER INFORMATION */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body p-4">

          <span className="badge bg-primary mb-3">
            {user?.role?.toUpperCase()}
          </span>

          <h2 className="fw-bold">
            {currentDashboard.title}
          </h2>

          <p className="text-secondary">
            Xin chào, {user?.name}!
          </p>

          <p>
            {currentDashboard.description}
          </p>

          <p>
            Email: <strong>{user?.email}</strong>
          </p>

          {/* CÁC NÚT CHỨC NĂNG */}

          <div className="d-flex gap-2 flex-wrap mt-3">

            <Link
              to={currentDashboard.action.path}
              className="btn btn-primary"
            >
              {currentDashboard.action.label}
            </Link>

            {currentDashboard.secondaryAction && (
              <Link
                to={currentDashboard.secondaryAction.path}
                className="btn btn-outline-primary"
              >
                {currentDashboard.secondaryAction.label}
              </Link>
            )}

            <button
              className="btn btn-outline-secondary"
              onClick={fetchStats}
              disabled={statsLoading}
            >
              {statsLoading ? "Đang tải..." : "Làm mới thống kê"}
            </button>

          </div>

        </div>

      </div>

      {/* STATISTICS */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

        <div>
          <h4 className="fw-bold mb-1">
            Thống kê tổng quan
          </h4>

          <p className="text-secondary small mb-0">
            Dữ liệu được cập nhật từ hệ thống.
          </p>
        </div>

      </div>

      {statsError && (
        <div className="alert alert-danger">
          {statsError}
        </div>
      )}

      <div className="row g-3 mb-5">

        {currentStats.map((item) => {

          const value = statsLoading
            ? "..."
            : stats?.[item.key] ?? "--";

          return (
            <StatCard
              key={item.key}
              label={item.label}
              value={
                typeof value === "number" && item.suffix
                  ? `${value}${item.suffix}`
                  : value
              }
              description={item.description}
              color={item.color}
            />
          );
        })}

      </div>

      {/* STUDENT PROGRESS */}

      {user?.role === "student" &&
        !statsLoading &&
        stats && (

          <div className="card border-0 shadow-sm mb-5">

            <div className="card-body p-4">

              <div className="d-flex justify-content-between mb-2">

                <h5 className="fw-bold mb-0">
                  Tiến độ học tập trung bình
                </h5>

                <strong className="text-success">
                  {stats.averageProgress ?? 0}%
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
                    width: `${Math.min(
                      100,
                      Math.max(
                        0,
                        stats.averageProgress || 0
                      )
                    )}%`,
                  }}
                  aria-valuenow={stats.averageProgress || 0}
                  aria-valuemin="0"
                  aria-valuemax="100"
                />

              </div>

              <p className="small text-secondary mt-2 mb-0">
                Tiến độ được tính dựa trên các khóa học bạn đã ghi danh.
              </p>

            </div>

          </div>
        )}

      {/* FEATURES */}

      <h4 className="fw-bold mb-3">
        Chức năng hệ thống
      </h4>

      <div className="row g-3">

        {features.map((feature, index) => (

          <div className="col-md-6" key={index}>

            <div className="card border-0 shadow-sm h-100">

              <div className="card-body">

                <h5>
                  <span className="text-primary me-2">
                    {index + 1}.
                  </span>

                  {feature}
                </h5>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Dashboard;