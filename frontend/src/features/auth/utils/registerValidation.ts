export interface RegisterFormData {
  displayName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: "Nam" | "Nữ" | "Khác" | "";
  school: string;
  major: string;
  interests: string[];
}

export const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

export const normalizePhoneNumber = (raw: string): string => {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+84")) {
    return ("0" + cleaned.slice(3)).replace(/\D/g, "").slice(0, 10);
  }
  return cleaned.replace(/\D/g, "").slice(0, 10);
};

export function validNewPassword(value: string): boolean {
  return Array.from(value).length >= 15 && value.length <= 64 && new TextEncoder().encode(value).length <= 72;
}

export const validateRegisterStep1 = (formData: RegisterFormData): string | null => {
  if (!formData.displayName.trim()) {
    return "Vui lòng nhập Họ và tên";
  }
  if (!formData.username.trim()) {
    return "Vui lòng nhập Tên đăng nhập";
  }
  if (!formData.password) {
    return "Vui lòng nhập Mật khẩu";
  }
  if (!/^[A-Za-z0-9_.-]{3,64}$/.test(formData.username.trim())) {
    return "Tên đăng nhập cần 3–64 ký tự gồm chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.";
  }
  if (!formData.email.trim()) return "Vui lòng nhập email.";
  if (!validNewPassword(formData.password)) {
    return "Mật khẩu cần 15–64 ký tự và tối đa 72 byte UTF-8.";
  }
  if (formData.password !== formData.confirmPassword) {
    return "Mật khẩu xác nhận không khớp";
  }
  return null;
};

export const validateRegisterStep2 = (formData: RegisterFormData): string | null => {
  const normalizedPhone = normalizePhoneNumber(formData.phoneNumber);
  if (!normalizedPhone) {
    return "Vui lòng nhập Số điện thoại";
  }
  if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    return "Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09)";
  }
  if (!formData.dateOfBirth.trim()) {
    return "Vui lòng nhập Ngày sinh";
  }
  if (!formData.gender) {
    return "Vui lòng chọn Giới tính";
  }
  return null;
};
