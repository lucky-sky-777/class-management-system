export interface RegisterFormData {
  displayName: string;
  username: string;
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
  if (formData.password.length < 6) {
    return "Mật khẩu phải có ít nhất 6 ký tự";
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
