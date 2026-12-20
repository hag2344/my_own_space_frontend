import { lazy } from "react";
import { Route } from "react-router-dom";

// 화면을 열 때 그 화면의 파일만 내려받는다
const Diary = lazy(() => import("../pages/Diary/Diary"));
const DiaryDetail = lazy(() => import("../pages/Diary/DiaryDetail"));
const DiaryModify = lazy(() => import("../pages/Diary/DiaryModify"));
const DiaryNew = lazy(() => import("../pages/Diary/DiaryNew"));

export const DiaryRoutes = (
  <>
    <Route path="/diary" element={<Diary />} />
    <Route path="/diary/new" element={<DiaryNew />} />
    <Route path="/diary/:id" element={<DiaryDetail />} />
    <Route path="/diary/:id/modify" element={<DiaryModify />} />
  </>
);
