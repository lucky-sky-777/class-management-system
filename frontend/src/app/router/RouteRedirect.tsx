import { generatePath, Navigate, useLocation, useParams } from "react-router-dom";
import type { paths, patterns } from "./paths";

type RedirectTarget =
  | (typeof paths)[keyof typeof paths]
  | (typeof patterns)[keyof typeof patterns];

export function RouteRedirect({ to }: { to: RedirectTarget }) {
  const params = useParams();
  const { search, hash, state } = useLocation();
  return (
    <Navigate
      replace
      to={{ pathname: generatePath(to, params), search, hash }}
      state={state}
    />
  );
}
