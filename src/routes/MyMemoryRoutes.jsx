import { lazy } from "react";
import { Route } from "react-router-dom";

// 화면을 열 때 그 화면의 파일만 내려받는다
const MyMemory = lazy(() => import("../pages/MyMemory/MyMemory"));
const MyMemoryDetail = lazy(() => import("../pages/MyMemory/MyMemoryDetail"));
const MyMemoryModify = lazy(() => import("../pages/MyMemory/MyMemoryModify"));
const MyMemoryNew = lazy(() => import("../pages/MyMemory/MyMemoryNew"));

export const MyMemoryRoutes = (
  <>
    <Route path="/mymemory" element={<MyMemory />} />
    <Route path="/mymemory/new" element={<MyMemoryNew />} />
    <Route path="/mymemory/:id" element={<MyMemoryDetail />} />
    <Route path="/mymemory/:id/modify" element={<MyMemoryModify />} />
  </>
);
