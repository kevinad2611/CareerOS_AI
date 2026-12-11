import type { Locale } from "../types";

export const authDict = {
  vi: {
    split: {
      headline: "Nền tảng AI tăng tốc sự nghiệp đa ngành theo cây ngành nghề 3 cấp độ",
      subheadline:
        "Phủ trọn 4 Nhóm ngành lớn · 14 Ngành · 59 Chuyên ngành — từ phân tích CV chuẩn ATS đến lộ trình 12 tháng, phân tích Skill Gap và xuất bản Portfolio song ngữ kèm PDF & QR.",
      bullets: [
        "Chấm điểm ATS 0–100 và gợi ý tối ưu đúng chuyên ngành trong dưới 10 giây",
        "Lộ trình 12 tháng tối thiểu 12 hành động thực chiến hỗ trợ thăng tiến & chuyển ngành",
        "Portfolio Tiếng Việt & Tiếng Anh tách biệt + file PDF A4 + QR Code",
      ],
      backHome: "← Về trang chủ",
    },
    login: {
      title: "Đăng nhập CareerOS AI",
      subtitle: "Tiếp tục hành trình tối ưu CV và lộ trình sự nghiệp của bạn.",
      emailLabel: "Email",
      passwordLabel: "Mật khẩu",
      forgotPassword: "Quên mật khẩu?",
      submit: "Đăng nhập",
      submitting: "Đang đăng nhập...",
      noAccount: "Chưa có tài khoản?",
      registerLink: "Đăng ký miễn phí",
      invalidForm: "Vui lòng kiểm tra lại email và mật khẩu.",
      failedError: "Đăng nhập thất bại. Vui lòng kiểm tra email hoặc mật khẩu.",
    },
    register: {
      title: "Tạo tài khoản miễn phí",
      subtitle: "Bắt đầu với 5 lượt phân tích AI miễn phí mỗi tháng — không cần thẻ thanh toán.",
      fullNameLabel: "Họ và tên",
      fullNamePlaceholder: "Nguyễn Văn A",
      emailLabel: "Email",
      userClassLabel: "Nhóm ngành nghề (3 cấp độ)",
      industryRequired: "Vui lòng chọn Nhóm ngành nghề (Cấp 1).",
      passwordLabel: "Mật khẩu",
      submit: "Tạo tài khoản miễn phí",
      submitting: "Đang khởi tạo tài khoản...",
      haveAccount: "Đã có tài khoản?",
      loginLink: "Đăng nhập",
      failedError: "Đăng ký không thành công.",
      strengthLabel: "Độ mạnh mật khẩu:",
      strengthLevels: ["Yếu", "Trung bình", "Khá mạnh", "Rất mạnh"],
    },
    verify: {
      title: "Xác thực địa chỉ Email",
      subtitlePrefix: "Chúng tôi đã gửi liên kết xác thực đến",
      subtitleFallback: "hộp thư email của bạn",
      instructions:
        "Vui lòng mở hộp thư (kiểm tra cả mục Spam/Quảng cáo) và nhấn vào liên kết xác thực để kích hoạt tài khoản CareerOS AI.",
      goToLogin: "Đi tới trang Đăng nhập",
      backRegister: "Đăng ký bằng email khác",
    },
    forgot: {
      title: "Khôi phục mật khẩu",
      subtitle: "Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.",
      emailLabel: "Email",
      submit: "Gửi liên kết khôi phục",
      submitting: "Đang gửi yêu cầu...",
      successTitle: "Đã gửi yêu cầu khôi phục!",
      successMessage:
        "Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi tới hộp thư của bạn.",
      backLogin: "← Quay lại đăng nhập",
      failedError: "Không thể gửi yêu cầu khôi phục mật khẩu.",
    },
  },
  en: {
    split: {
      headline: "The cross-industry AI career platform powered by a 3-level taxonomy",
      subheadline:
        "Covering 4 Industry Groups · 14 Sectors · 59 Specializations — from ATS resume scoring to a 12-month roadmap, Skill Gap insights, and separate VI/EN Portfolios with A4 PDF & QR.",
      bullets: [
        "Industry-calibrated ATS scoring (0–100) and actionable resume fixes under 10s",
        "12-month career roadmap with 12+ deliverables for promotion or career pivots",
        "Separate Vietnamese & English Portfolios + A4 PDF & QR Code",
      ],
      backHome: "← Back to home",
    },
    login: {
      title: "Sign in to CareerOS AI",
      subtitle: "Continue optimizing your resume and 12-month career roadmap.",
      emailLabel: "Email",
      passwordLabel: "Password",
      forgotPassword: "Forgot password?",
      submit: "Sign In",
      submitting: "Signing in...",
      noAccount: "Don't have an account?",
      registerLink: "Sign up free",
      invalidForm: "Please check your email and password.",
      failedError: "Sign-in failed. Please check your email or password.",
    },
    register: {
      title: "Create your free account",
      subtitle: "Start with 5 free AI requests every month — no credit card required.",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Alex Nguyen",
      emailLabel: "Email",
      userClassLabel: "Career Industry (3 Levels)",
      industryRequired: "Please select your Level 1 Industry Group.",
      passwordLabel: "Password",
      submit: "Create Free Account",
      submitting: "Creating account...",
      haveAccount: "Already have an account?",
      loginLink: "Sign In",
      failedError: "Registration failed. Please try again.",
      strengthLabel: "Password strength:",
      strengthLevels: ["Weak", "Fair", "Strong", "Very Strong"],
    },
    verify: {
      title: "Verify your email address",
      subtitlePrefix: "We sent a verification link to",
      subtitleFallback: "your email inbox",
      instructions:
        "Please check your inbox (and Spam/Promotions folder) and click the verification link to activate your CareerOS AI account.",
      goToLogin: "Go to Sign In",
      backRegister: "Register with another email",
    },
    forgot: {
      title: "Reset your password",
      subtitle: "Enter your registered email to receive a password reset link.",
      emailLabel: "Email",
      submit: "Send Reset Link",
      submitting: "Sending request...",
      successTitle: "Reset link sent!",
      successMessage:
        "If an account exists for that email, a password reset link has been sent to your inbox.",
      backLogin: "← Back to Sign In",
      failedError: "Unable to send password reset email.",
    },
  },
} as const;

export function getAuthDict(locale: Locale) {
  return authDict[locale];
}
