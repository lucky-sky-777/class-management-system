import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { paths } from "@app/router/paths";
import { readFileId } from "@app/router/params";
import { Icons } from "@shared/components/icons";
import { HomeSearchInput } from "../components/HomeSearchInput";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const navigate = useNavigate();

  if (readFileId(params)) {
    return <Navigate replace to={{ pathname: paths.documents, search: params.toString() }} />;
  }

  function search(term: string) {
    const q = term.trim();
    if (q) navigate({ pathname: paths.documents, search: new URLSearchParams({ q }).toString() });
  }

  return (
    <form
      role="search"
      className="flex w-full max-w-150 flex-col items-center gap-6 pb-16 md:pb-24"
      onSubmit={(event) => {
        event.preventDefault();
        search(query);
      }}
    >
      <h1 translate="no" className="flex items-center gap-3 text-ui-large-title font-semibold tracking-tight text-ink">
        <span className="flex size-12 items-center justify-center rounded-ui-window bg-accent-fill text-accent-ink">
          <Icons.AcademicCap size={30} />
        </span>
        iClass
      </h1>
      <HomeSearchInput value={query} onChange={setQuery} onSearch={search} />
    </form>
  );
}
