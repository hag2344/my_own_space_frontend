import { lazy } from "react";
import { Route } from "react-router-dom";
import { PATHS } from "../config/paths";

// 화면을 열 때 그 화면의 파일만 내려받는다
const MyMemory = lazy(() => import("../pages/MyMemory/MyMemory"));
const MyMemoryDetail = lazy(() => import("../pages/MyMemory/MyMemoryDetail"));
const MyMemoryModify = lazy(() => import("../pages/MyMemory/MyMemoryModify"));
const MyMemoryNew = lazy(() => import("../pages/MyMemory/MyMemoryNew"));

export const MyMemoryRoutes = (
  <>
    <Route path={PATHS.mymemory} element={<MyMemory />} />
    <Route path={`${PATHS.mymemory}/new`} element={<MyMemoryNew />} />
    <Route path={`${PATHS.mymemory}/:id`} element={<MyMemoryDetail />} />
    <Route path={`${PATHS.mymemory}/:id/modify`} element={<MyMemoryModify />} />
  </>
);
