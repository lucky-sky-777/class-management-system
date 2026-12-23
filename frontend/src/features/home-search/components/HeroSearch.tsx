import React, { useState } from "react";
import { Icons } from "@shared/components/icons";
import { Button, PageHeader, SearchInput, Tabs } from "@shared/components/ui";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
  selectedExt: string;
  onSelectExt: (ext: string) => void;
  onOpenAI: () => void;
}

const FILE_FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "pdf", label: "PDF" },
  { id: "doc", label: "Word" },
  { id: "ppt", label: "Slide" },
  { id: "xls", label: "Excel" },
];

export const HeroSearch: React.FC<HeroSearchProps> = ({
  onSearch,
  currentQuery,
  selectedExt,
  onSelectExt,
  onOpenAI,
}) => {
  const [inputValue, setInputValue] = useState(currentQuery);
  const [prevQuery, setPrevQuery] = useState(currentQuery);

  if (currentQuery !== prevQuery) {
    setInputValue(currentQuery);
    setPrevQuery(currentQuery);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(inputValue.trim());
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tài liệu"
        description="Tìm kiếm giáo trình, bài giảng, đề thi và hỏi đáp trực tiếp cùng trợ lý AI."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenAI}
            leftIcon={<Icons.Assistant size={15} />}
          >
            Hỏi trợ lý AI
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-ui-card border border-hairline bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSubmit} className="min-w-0 flex-1 sm:max-w-lg">
          <SearchInput
            value={inputValue}
            onChange={(val) => {
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, tên môn học…"
          />
        </form>

        <Tabs
          items={FILE_FILTERS}
          value={selectedExt}
          onChange={onSelectExt}
          variant="segmented"
          ariaLabel="Lọc theo định dạng tài liệu"
        />
      </div>
    </div>
  );
};
