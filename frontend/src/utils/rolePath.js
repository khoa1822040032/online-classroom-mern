// Xác định trang Dashboard dựa trên vai trò

export const getDashboardPath = (role) => {
  switch (role) {
    case "admin":
      return "/admin";

    case "teacher":
      return "/teacher";

    case "student":
      return "/student";

    default:
      return "/login";
  }
};