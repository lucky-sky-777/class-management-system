import { generatePath } from "react-router-dom";

const classes = "/classes";
const classDetail = `${classes}/:classId`;
const classDocuments = `${classDetail}/documents`;
const profile = "/profile";

export const paths = {
  home: "/",
  documents: "/documents",
  landing: "/landing",
  login: "/login",
  register: "/register",
  oauthCallback: "/oauth2-signin-redirect",
  classes,
  favorites: "/favorites",
  friends: "/friends",
  profile,
  password: `${profile}/password`,
  settings: "/settings",
} as const;

export const patterns = {
  classDetail,
  classDocuments,
  classFolder: `${classDocuments}/folders/:folderId`,
  classMembers: `${classDetail}/members`,
  document: "/documents/:documentId",
  userProfile: "/users/:userId",
} as const;

type ResourceId = string | number;

export const classDocumentsPath = (classId: ResourceId) =>
  generatePath(patterns.classDocuments, { classId: String(classId) });

export const classFolderPath = (classId: ResourceId, folderId: ResourceId) =>
  generatePath(patterns.classFolder, {
    classId: String(classId),
    folderId: String(folderId),
  });

export const classMembersPath = (classId: ResourceId) =>
  generatePath(patterns.classMembers, { classId: String(classId) });

export const documentPath = (documentId: ResourceId) =>
  generatePath(patterns.document, { documentId: String(documentId) });

export const userProfilePath = (userId: ResourceId) =>
  generatePath(patterns.userProfile, { userId: String(userId) });
