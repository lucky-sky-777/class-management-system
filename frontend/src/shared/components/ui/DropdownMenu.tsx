import React from "react";
import { Menu } from "@/components/lg";

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: "default" | "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  trigger: (props: {
    isOpen: boolean;
    onClick: (e: React.MouseEvent) => void;
    "aria-expanded": boolean;
    "aria-haspopup": "menu";
  }) => React.ReactNode;
  header?: React.ReactNode;
  items: DropdownMenuItem[];
  align?: "left" | "right";
  side?: "bottom" | "top";
  menuClassName?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  align = "right",
}) => {
  const regularItems = items.filter((item) => item.variant !== "danger");
  const dangerItems = items.filter((item) => item.variant === "danger");

  const entries = [
    ...regularItems.map((item) => ({
      label: item.label,
      icon: item.icon,
      onSelect: item.disabled ? undefined : item.onSelect,
    })),
    ...dangerItems.map((item, idx) => ({
      label: item.label,
      icon: item.icon,
      destructive: true,
      separatorBefore: idx === 0 && regularItems.length > 0,
      onSelect: item.disabled ? undefined : item.onSelect,
    })),
  ];

  return (
    <Menu
      align={align === "left" ? "start" : "end"}
      label="Tùy chọn"
      items={entries}
      trigger={(props) =>
        trigger({
          isOpen: props["aria-expanded"],
          onClick: (e) => {
            e.stopPropagation();
            props.onClick();
          },
          "aria-expanded": props["aria-expanded"],
          "aria-haspopup": props["aria-haspopup"],
        })
      }
    />
  );
};
