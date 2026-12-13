import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import StudentCourseMaterials from "./pages/student/StudentCourseMaterials";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

// Teacher
import MyCourses from "./pages/teacher/MyCourses";
import CourseForm from "./pages/teacher/CourseForm";
import CourseMaterials from "./pages/teacher/CourseMaterials";

// Admin
import Categories from "./pages/admin/Categories";

// Student
import CourseCatalog from "./pages/student/CourseCatalog";
import CourseDetail from "./pages/student/CourseDetail";
import MyLearning from "./pages/student/MyLearning";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import CourseStudents from "./pages/teacher/CourseStudents";
import StudentAssignments from "./pages/student/StudentAssignments";
import TeacherSubmissions from "./pages/teacher/TeacherSubmissions";
function App() {
  return (
    <AuthProvider>

      <BrowserRouter>

        <Routes>

          {/* Trang mặc định */}
          <Route
            path="/"
            element={
              <Navigate to="/dashboard" replace />
            }
          />

          {/* Đăng nhập */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />

          {/* Đăng ký */}
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />

          {/* Dashboard chung */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* ========================= */}
          {/* ADMIN */}
          {/* ========================= */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Categories />
              </ProtectedRoute>
            }
          />

          {/* ========================= */}
          {/* TEACHER */}
          {/* ========================= */}
          <Route
  path="/teacher/assignments/:assignmentId/submissions"
  element={
    <ProtectedRoute allowedRoles={["teacher"]}>
      <TeacherSubmissions />
    </ProtectedRoute>
  }
/>
          <Route
  path="/teacher/courses/:id/assignments"
  element={
    <ProtectedRoute allowedRoles={["teacher"]}>
      <TeacherAssignments />
    </ProtectedRoute>
  }
/>
<Route
  path="/teacher/courses/:id/materials"
  element={
    <ProtectedRoute allowedRoles={["teacher"]}>
      <CourseMaterials />
    </ProtectedRoute>
  }
/>
          <Route
  path="/teacher/courses/:id/students"
  element={
    <ProtectedRoute allowedRoles={["teacher"]}>
      <CourseStudents />
    </ProtectedRoute>
  }
/>

          <Route
            path="/teacher/courses"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <MyCourses />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/courses/new"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <CourseForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/courses/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <CourseForm />
              </ProtectedRoute>
            }
          />

          {/* ========================= */}
          {/* STUDENT */}
          {/* ========================= */}
          <Route
  path="/student/courses/:id/assignments"
  element={
    <ProtectedRoute allowedRoles={["student"]}>
      <StudentAssignments />
    </ProtectedRoute>
  }
/>
<Route
  path="/student/courses/:id/learn"
  element={
    <ProtectedRoute allowedRoles={["student"]}>
      <StudentCourseMaterials />
    </ProtectedRoute>
  }
/>
          <Route
  path="/student/my-learning"
  element={
    <ProtectedRoute allowedRoles={["student"]}>
      <MyLearning />
    </ProtectedRoute>
  }
/>

          <Route
            path="/student/courses"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <CourseCatalog />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/courses/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <CourseDetail />
              </ProtectedRoute>
            }
          />

          {/* Trang không tồn tại */}
          <Route
            path="*"
            element={
              <Navigate to="/dashboard" replace />
            }
          />

        </Routes>

      </BrowserRouter>

    </AuthProvider>
  );
}

export default App;