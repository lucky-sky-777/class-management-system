import assert from "node:assert/strict";
import { after, test } from "node:test";
import { generatePath, matchRoutes } from "react-router-dom";
import { createServer } from "vite";

// Load the application's actual route objects with the same TSX and aliases as Vite.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const { routes } = await vite.ssrLoadModule("/src/app/router/routes.tsx");
const links = await vite.ssrLoadModule("/src/app/router/paths.ts");
const { sortHistory } = await vite.ssrLoadModule("/src/features/home-search/sortHistory.ts");

test("history ranks case-insensitive Vietnamese matches without losing recency", () => {
  const history = ["Vật lý", "Đề TOÁN", "Toán 2", "toán", "TOÁN 1", "Hóa"].map(
    (search_query, id) => ({ id, search_query }),
  );
  const ids = (query) => sortHistory(history, query).map((item) => item.id);
  assert.deepEqual(ids("  tOáN ".normalize("NFD")), [3, 2, 4, 1, 0, 5]);
  assert.deepEqual(ids("hÓ"), [5, 0, 1, 2, 3, 4]);
  assert.deepEqual(ids("   "), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(ids("xyz"), [0, 1, 2, 3, 4, 5]);
});

function match(url) {
  const matches = matchRoutes(routes, url);
  assert.ok(matches, url);
  return matches;
}

test("public and protected pages mount only in their intended layouts", () => {
  const branches = {
    "/landing": ["landing"],
    "/login": ["public", "login"],
    "/register": ["public", "register"],
    "/oauth2-signin-redirect?provider=google": ["public", "oauth-callback"],
    "/": ["protected", "app", "home"],
    "/classes": ["protected", "app", "classes", "class-list"],
    "/classes/7/documents?fileId=22": ["protected", "app", "classes", "class", "class-documents"],
    "/classes/7/documents/folders/12?fileId=22": ["protected", "app", "classes", "class", "class-folder"],
    "/classes/7/members": ["protected", "app", "classes", "class", "class-members"],
    "/favorites": ["protected", "app", "favorites"],
    "/friends": ["protected", "app", "friends"],
    "/profile": ["protected", "app", "profile", "my-profile"],
    "/profile/password": ["protected", "app", "profile", "password"],
    "/users/3": ["protected", "app", "user-profile"],
    "/documents/22": ["protected", "viewer", "document"],
    "/documents": ["protected", "app", "documents"],
    "/documents?q=to%C3%A1n": ["protected", "app", "documents"],
    "/users": ["public", "not-found"],
    "/classes/7/unknown": ["public", "not-found"],
  };
  for (const [url, ids] of Object.entries(branches)) {
    assert.deepEqual(match(url).map(({ route }) => route.id), ids, url);
  }
});

test("resource links round-trip through the route parameters", () => {
  for (const [build, id, param] of [
    [links.classDocumentsPath, "class-documents", "classId"],
    [links.classMembersPath, "class-members", "classId"],
    [links.userProfilePath, "user-profile", "userId"],
    [links.documentPath, "document", "documentId"],
  ]) {
    for (const value of [21, "9007199254740993"]) {
      const { route, params } = match(build(value)).at(-1);
      assert.equal(route.id, id);
      assert.equal(params[param], String(value));
    }
  }
});

test("legacy URLs and the class index target canonical pages in one step", () => {
  const redirects = {
    "/groups": "/classes",
    "/class/7": "/classes/7/documents",
    "/class/7/document": "/classes/7/documents",
    "/class/7/members": "/classes/7/members",
    "/classes/7": "/classes/7/documents",
    "/change-password": "/profile/password",
    "/profile/3": "/users/3",
  };
  for (const [url, target] of Object.entries(redirects)) {
    const matches = match(url);
    assert.equal(matches[0].route.id, "protected");
    const { route, params } = matches.at(-1);
    assert.equal(generatePath(route.element.props.to, params), target, url);
    const destination = match(target);
    assert.equal(destination[0].route.id, "protected");
    assert.ok(destination.at(-1).route.Component, target);
  }
});

test("invalid IDs cannot select resources and fileId remains optional", async () => {
  const { isResourceId, readFileId } = await vite.ssrLoadModule("/src/app/router/params.ts");
  for (const id of ["", "abc", "1/2", "-1", "1.5", "1e2", "9223372036854775808"]) {
    assert.equal(isResourceId(id), false);
    assert.equal(readFileId(new URLSearchParams({ fileId: id })), null);
  }
  assert.equal(readFileId(new URLSearchParams()), null);
  const search = new URLSearchParams("fileId=9007199254740993&sort=name");
  assert.equal(readFileId(search), "9007199254740993");
  assert.equal(search.get("sort"), "name");
});

test("a shared folder link resolves on a fresh visit with or without a file", () => {
  const url = links.classFolderPath("7", 12);
  assert.equal(url, "/classes/7/documents/folders/12");
  for (const suffix of ["", "?fileId=22"]) {
    const { params, route } = match(url + suffix).at(-1);
    assert.equal(route.id, "class-folder");
    assert.deepEqual(params, { classId: "7", folderId: "12" });
  }
});
