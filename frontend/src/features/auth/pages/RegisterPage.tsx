import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { authApi } from "@features/auth/api";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { Button } from "@shared/components/Button";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  GraduationCap,
  Phone,
  Calendar,
  Plus,
  Minus,
  Check,
} from "lucide-react";

const INITIAL_INTERESTS = [
  "Khoa học và Công nghệ",
  "Y tế và Sức khỏe",
  "Giáo dục",
  "Thiết kế",
  "Chính trị",
  "Pháp luật",
  "Kinh tế",
  "Xây dựng",
];

const MORE_INTERESTS = [
  "Nghệ thuật & Âm nhạc",
  "Truyền thông & Marketing",
  "Môi trường & Sinh thái",
  "Tâm lý & Xã hội",
];

const INITIAL_HOBBIES = ["Code", "Vẽ", "Thiết kế", "Xem phim", "Chụp ảnh"];

const MORE_HOBBIES = [
  "Đọc sách",
  "Chơi game",
  "Nghe nhạc",
  "Du lịch",
  "Viết lách",
];

const STEPS = [
  { id: 1, label: "Tài khoản" },
  { id: 2, label: "Thông tin" },
  { id: 3, label: "Cá nhân hóa" },
] as const;

export const RegisterPage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    displayName: "",
    username: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "" as "Nam" | "Nữ" | "Khác" | "",
    major: "",
    interests: [] as string[],
    hobbies: [] as string[],
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [showAllHobbies, setShowAllHobbies] = useState(false);
  const [registeredUserId, setRegisteredUserId] = useState<number | null>(null);
  const [registeredUsername, setRegisteredUsername] = useState<string | null>(null);

  const { signup, isLoading, error } = useAuthInternal();
  const { refetch } = useFetchCurrentUser();
  const navigate = useNavigate();

  const handleNextFromStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!formData.displayName.trim()) {
      setLocalError("Vui lòng nhập họ và tên");
      return;
    }
    if (!formData.username.trim()) {
      setLocalError("Vui lòng nhập tên đăng nhập");
      return;
    }
    if (!formData.password) {
      setLocalError("Vui lòng nhập mật khẩu");
      return;
    }
    if (formData.password.length < 6) {
      setLocalError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp");
      return;
    }

    if (registeredUserId && registeredUsername === formData.username) {
      setStep(2);
      return;
    }

    const result = await signup({
      username: formData.username,
      password: formData.password,
      display_name: formData.displayName,
    });

    if (result.success) {
      if (result.userId) {
        setRegisteredUserId(result.userId);
      }
      setRegisteredUsername(formData.username);
      setStep(2);
    } else {
      setLocalError(result.error || "Đăng ký không thành công, vui lòng thử lại");
    }
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!formData.phoneNumber.trim()) {
      setLocalError("Vui lòng nhập số điện thoại");
      return;
    }
    if (!formData.dateOfBirth.trim()) {
      setLocalError("Vui lòng nhập ngày sinh");
      return;
    }
    if (!formData.gender) {
      setLocalError("Vui lòng chọn giới tính");
      return;
    }

    setStep(3);
  };

  const handleCompleteStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    try {
      if (registeredUserId) {
        await authApi.updateUser(registeredUserId, {
          major: formData.major,
          phone: formData.phoneNumber,
          display_name: formData.displayName,
        });
      }
      await refetch();
      navigate("/");
    } catch (err) {
      console.error("Lỗi cập nhật hồ sơ:", err);
      navigate("/");
    }
  };

  const toggleInterest = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(item)
        ? prev.interests.filter((i) => i !== item)
        : [...prev.interests, item],
    }));
  };

  const toggleHobby = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      hobbies: prev.hobbies.includes(item)
        ? prev.hobbies.filter((h) => h !== item)
        : [...prev.hobbies, item],
    }));
  };

  const displayedInterests = showAllInterests
    ? [...INITIAL_INTERESTS, ...MORE_INTERESTS]
    : INITIAL_INTERESTS;

  const displayedHobbies = showAllHobbies
    ? [...INITIAL_HOBBIES, ...MORE_HOBBIES]
    : INITIAL_HOBBIES;

  return (
    <div className="min-h-dvh bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Stepper */}
      <nav
        aria-label="Tiến trình đăng ký"
        className="w-full max-w-[460px] mb-6"
      >
        <ol className="flex items-center justify-between relative px-4 sm:px-6">
          <div
            aria-hidden="true"
            className={`absolute top-4 left-[18%] right-[50%] h-[2px] -translate-y-1/2 transition-colors duration-200 ${
              step >= 2 ? "bg-[var(--primary)]" : "bg-[var(--rule-md)]"
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute top-4 left-[50%] right-[18%] h-[2px] -translate-y-1/2 transition-colors duration-200 ${
              step >= 3 ? "bg-[var(--primary)]" : "bg-[var(--rule-md)]"
            }`}
          />

          {STEPS.map((s) => {
            const isCompleted = step > s.id;
            const isCurrent = step === s.id;
            return (
              <li
                key={s.id}
                className="flex flex-col items-center relative z-10"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-colors duration-200 tabular-nums ${
                    isCompleted
                      ? "bg-[var(--primary)] border-[var(--primary)] text-white"
                      : isCurrent
                        ? "bg-[var(--bg-surface)] border-[var(--primary)] text-[var(--primary-text)]"
                        : "bg-[var(--bg-surface)] border-[var(--rule-md)] text-[var(--ink-3)]"
                  }`}
                >
                  {isCompleted ? <Check size={14} aria-hidden="true" /> : s.id}
                </div>
                <span
                  className={`text-xs mt-1.5 font-medium ${
                    isCurrent || isCompleted
                      ? "text-[var(--primary-text)]"
                      : "text-[var(--ink-3)]"
                  }`}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Card */}
      <div className="card w-full max-w-[460px] shadow-[var(--shadow-sm)] animate-fade-up relative">
        <div className="px-6 sm:px-8 pt-7 pb-4 text-center flex flex-col items-center relative">
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                setLocalError(null);
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="absolute left-5 top-6 text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors p-2 rounded-[var(--r-md)] hover:bg-[var(--bg-surface-2)] min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Quay lại bước trước"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <div className="w-11 h-11 rounded-[var(--r-lg)] bg-[var(--primary-fill)] border border-[var(--primary-border)] flex items-center justify-center text-[var(--primary-text)] mb-3.5">
            <GraduationCap size={24} aria-hidden="true" />
          </div>

          {step === 1 && (
            <>
              <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
                Tạo tài khoản
              </h1>
              <p className="text-sm text-[var(--ink-3)] mt-1">
                Bắt đầu hành trình học tập cùng EduAdmin
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
                Thông tin cơ bản
              </h1>
              <p className="text-sm text-[var(--ink-3)] mt-1">
                Giúp EduAdmin cá nhân hóa trải nghiệm của bạn
              </p>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
                Hồ sơ cá nhân hóa
              </h1>
              <p className="text-sm text-[var(--ink-3)] mt-1">
                Dùng để gợi ý tài liệu và nhóm học phù hợp
              </p>
            </>
          )}
        </div>

        {(error || localError) && (
          <div className="px-6 sm:px-8 pb-2">
            <div
              role="alert"
              className="p-3 bg-[var(--red-fill)] border border-[var(--red-border)] rounded-[var(--r-md)] text-[var(--red-text)] text-xs font-medium"
            >
              {error || localError}
            </div>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <form
            onSubmit={handleNextFromStep1}
            className="px-6 sm:px-8 pb-8 pt-2 space-y-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-display-name" className="input-label">
                Họ và tên
              </label>
              <div className="input-field">
                <User size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-display-name"
                  name="displayName"
                  type="text"
                  autoComplete="name"
                  placeholder="Ví dụ: Nguyễn Văn An…"
                  value={formData.displayName}
                  onChange={(e) =>
                    setFormData({ ...formData, displayName: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-username" className="input-label">
                Tên đăng nhập
              </label>
              <div className="input-field">
                <User size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  placeholder="Ví dụ: nva_2026…"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-password" className="input-label">
                Mật khẩu
              </label>
              <div className="input-field">
                <Lock size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Ít nhất 6 ký tự…"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-1 rounded transition-colors shrink-0"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-confirm-password" className="input-label">
                Xác nhận mật khẩu
              </label>
              <div className="input-field">
                <Lock size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu…"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-1 rounded transition-colors shrink-0"
                  aria-label={
                    showConfirmPassword
                      ? "Ẩn mật khẩu xác nhận"
                      : "Hiện mật khẩu xác nhận"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2"
            >
              {isLoading ? "Đang xử lý…" : "Tiếp tục"}
            </Button>

            <div className="text-center pt-4 border-t border-[var(--rule)]">
              <p className="text-sm text-[var(--ink-2)]">
                Đã có tài khoản?{" "}
                <Link
                  to="/login"
                  className="text-[var(--primary-text)] font-semibold hover:underline"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form
            onSubmit={handleNextFromStep2}
            className="px-6 sm:px-8 pb-8 pt-2 space-y-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-phone" className="input-label">
                Số điện thoại
              </label>
              <div className="input-field">
                <Phone size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-phone"
                  name="phoneNumber"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="Ví dụ: 091 234 5678…"
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-dob" className="input-label">
                Ngày sinh
              </label>
              <div className="input-field">
                <Calendar size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="reg-dob"
                  name="dateOfBirth"
                  type="text"
                  autoComplete="bday"
                  placeholder="dd/mm/yyyy…"
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="input-label">Giới tính</span>
              <div className="grid grid-cols-3 gap-2.5">
                {(["Nam", "Nữ", "Khác"] as const).map((gender) => {
                  const selected = formData.gender === gender;
                  return (
                    <button
                      key={gender}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender })}
                      aria-pressed={selected}
                      className={`py-2.5 px-3 rounded-[var(--r-md)] border text-xs font-semibold transition-colors min-h-[40px] ${
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                          : "border-[var(--rule-md)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-2)]"
                      }`}
                    >
                      {gender}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
              Tiếp tục
            </Button>

            <div className="text-center pt-4 border-t border-[var(--rule)]">
              <p className="text-sm text-[var(--ink-2)]">
                Đã có tài khoản?{" "}
                <Link
                  to="/login"
                  className="text-[var(--primary-text)] font-semibold hover:underline"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form
            onSubmit={handleCompleteStep3}
            className="px-6 sm:px-8 pb-8 pt-2 space-y-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-major" className="input-label">
                Ngành học
              </label>
              <div className="input-field">
                <GraduationCap
                  size={16}
                  className="text-[var(--ink-3)] shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="reg-major"
                  name="major"
                  type="text"
                  autoComplete="off"
                  placeholder="Ví dụ: Công nghệ thông tin…"
                  value={formData.major}
                  onChange={(e) =>
                    setFormData({ ...formData, major: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="input-label">Lĩnh vực quan tâm (chọn nhiều)</span>
              <div className="flex flex-wrap gap-2">
                {displayedInterests.map((item) => {
                  const isSelected = formData.interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                          : "border-[var(--rule-md)] bg-[var(--bg-surface)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAllInterests((prev) => !prev)}
                  className="text-xs text-[var(--primary-text)] hover:underline font-medium inline-flex items-center gap-1"
                >
                  {showAllInterests ? (
                    <>
                      <Minus size={12} aria-hidden="true" /> Thu gọn
                    </>
                  ) : (
                    <>
                      <Plus size={12} aria-hidden="true" /> Xem thêm
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="input-label">Sở thích (chọn nhiều)</span>
              <div className="flex flex-wrap gap-2">
                {displayedHobbies.map((item) => {
                  const isSelected = formData.hobbies.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleHobby(item)}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                          : "border-[var(--rule-md)] bg-[var(--bg-surface)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAllHobbies((prev) => !prev)}
                  className="text-xs text-[var(--primary-text)] hover:underline font-medium inline-flex items-center gap-1"
                >
                  {showAllHobbies ? (
                    <>
                      <Minus size={12} aria-hidden="true" /> Thu gọn
                    </>
                  ) : (
                    <>
                      <Plus size={12} aria-hidden="true" /> Xem thêm
                    </>
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2"
            >
              {isLoading ? "Đang hoàn tất…" : "Hoàn thành đăng ký"}
            </Button>

            <div className="text-center pt-4 border-t border-[var(--rule)]">
              <p className="text-sm text-[var(--ink-2)]">
                Đã có tài khoản?{" "}
                <Link
                  to="/login"
                  className="text-[var(--primary-text)] font-semibold hover:underline"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
