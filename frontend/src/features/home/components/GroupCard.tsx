import React, { useState } from "react";
import {
  MoreVertical,
  ArrowUpRight,
  Edit2,
  Trash2,
  LogOut,
  Clock,
  Lock,
  Globe,
  Check,
  Copy,
} from "lucide-react";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  isOpenMenu: boolean;
  featured?: boolean;
  onToggleMenu: (e: React.MouseEvent) => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onLeave: (e: React.MouseEvent) => void;
  onClick: () => void;
}

const CARD_ACCENTS = [
  { bg: "bg-[#E0F2FE] dark:bg-sky-950/60", tag: "bg-sky-500 text-white" },
  {
    bg: "bg-[#DCFCE7] dark:bg-emerald-950/60",
    tag: "bg-emerald-600 text-white",
  },
  { bg: "bg-[#FEF3C7] dark:bg-amber-950/60", tag: "bg-amber-500 text-black" },
  { bg: "bg-[#F3E8FF] dark:bg-purple-950/60", tag: "bg-purple-600 text-white" },
  { bg: "bg-[#FFE4E6] dark:bg-rose-950/60", tag: "bg-rose-500 text-white" },
];

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
  isOpenMenu,
  featured = false,
  onToggleMenu,
  onEdit,
  onDelete,
  onLeave,
  onClick,
}) => {
  const [copied, setCopied] = useState(false);
  const isPublic = item.privacy === ClassPrivacy.PUBLIC;
  const isPending = item.status === ClassStatus.PENDING_REQUEST;
  const accent = CARD_ACCENTS[item.id % CARD_ACCENTS.length];

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      onClick={onClick}
      className={`group relative bg-[var(--bg-surface)] border-2 border-[var(--ink-1)]/15 hover:border-[var(--primary)]/60 rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all duration-200 hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.06)] ${
        featured ? "md:col-span-2" : "col-span-1"
      }`}
    >
      <div>
        {/* Thanh trên: Mã lớp + Trạng thái + Menu */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Mã lớp bấm sao chép */}
            <button
              type="button"
              onClick={handleCopyCode}
              title="Bấm để sao chép mã lớp"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-bold tracking-wider uppercase transition-transform active:scale-95 ${accent.tag}`}
            >
              <span>{item.code}</span>
              {copied ? (
                <Check size={12} />
              ) : (
                <Copy size={11} className="opacity-80" />
              )}
            </button>

            {/* Nhãn Công khai / Riêng tư */}
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ink-2)] bg-[var(--bg-surface-2)] px-2.5 py-1 rounded-md">
              {isPublic ? <Globe size={11} /> : <Lock size={11} />}
              {isPublic ? "Công khai" : "Riêng tư"}
            </span>
          </div>

          {/* Menu 3 chấm */}
          <div className="relative">
            <button
              type="button"
              onClick={onToggleMenu}
              aria-label="Tùy chọn lớp"
              className="p-1.5 rounded-lg text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors focus:outline-none shadow-none"
            >
              <MoreVertical size={17} />
            </button>

            {isOpenMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 mt-1.5 w-40 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-xl shadow-none py-1 z-50"
              >
                {isAdmin ? (
                  <>
                    <button
                      type="button"
                      onClick={onEdit}
                      className="flex items-center gap-2.5 w-full px-3.5 py-2 text-xs font-bold text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] text-left focus:outline-none active:shadow-none shadow-none"
                    >
                      <Edit2 size={14} /> Chỉnh sửa
                    </button>
                    <button
                      type="button"
                      onClick={onDelete}
                      className="flex items-center gap-2.5 w-full px-3.5 py-2 text-xs font-bold text-[var(--red-text)] hover:bg-[var(--red-fill)] text-left focus:outline-none active:shadow-none shadow-none"
                    >
                      <Trash2 size={14} /> Xóa lớp
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onLeave}
                    className="flex items-center gap-2.5 w-full px-3.5 py-2 text-xs font-bold text-[var(--red-text)] hover:bg-[var(--red-fill)] text-left focus:outline-none active:shadow-none shadow-none"
                  >
                    <LogOut size={14} /> Rời lớp
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Nội dung chính */}
        <div className="space-y-2">
          <h3
            className={`font-extrabold text-[var(--ink-1)] tracking-tight leading-snug line-clamp-1 ${
              featured ? "text-xl sm:text-2xl" : "text-lg"
            }`}
          >
            {item.name}
          </h3>
          <p
            className={`text-[var(--ink-2)] leading-relaxed ${
              featured
                ? "text-sm line-clamp-2 max-w-2xl"
                : "text-xs line-clamp-2"
            }`}
          >
            {item.description ||
              "Không gian lưu trữ tài liệu, bài tập và thảo luận nhóm."}
          </p>
        </div>
      </div>

      {/* Chân thẻ: Người tạo & Nút vào lớp */}
      <div
        className={`mt-6 p-3 rounded-xl flex items-center justify-between gap-3 ${accent.bg}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/20 flex items-center justify-center font-bold text-xs text-[var(--ink-1)] shrink-0 overflow-hidden">
            {item.owner_avatar_url ? (
              <img
                src={item.owner_avatar_url}
                alt={item.owner_display_name}
                className="w-full h-full object-cover"
              />
            ) : (
              (item.owner_display_name || "G")
                .trim()
                .split(" ")
                .pop()
                ?.charAt(0)
                ?.toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[var(--ink-3)] leading-none">
              Trưởng nhóm
            </p>
            <p className="text-xs font-bold text-[var(--ink-1)] truncate mt-0.5">
              {item.owner_display_name || "Quản trị viên"}
            </p>
          </div>
        </div>

        {isPending ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--amber-text)] bg-[var(--bg-surface)] px-2.5 py-1.5 rounded-lg border border-[var(--amber-border)] shrink-0">
            <Clock size={12} /> Chờ duyệt
          </span>
        ) : (
          <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ink-1)] text-[var(--bg-surface)] text-xs font-bold group-hover:bg-[var(--primary)] group-hover:text-white transition-colors shrink-0">
            <span>Vào lớp</span>
            <ArrowUpRight
              size={15}
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </div>
        )}
      </div>
    </div>
  );
};
