import { lazy } from "react";
import { Route } from "react-router-dom";
import { PATHS } from "../config/paths";

// 화면을 열 때 그 화면의 파일만 내려받는다
const Diary = lazy(() => import("../pages/Diary/Diary"));
const DiaryDetail = lazy(() => import("../pages/Diary/DiaryDetail"));
const DiaryModify = lazy(() => import("../pages/Diary/DiaryModify"));
const DiaryNew = lazy(() => import("../pages/Diary/DiaryNew"));

export const DiaryRoutes = (
  <>
    <Route path={PATHS.diary} element={<Diary />} />
    <Route path={`${PATHS.diary}/new`} element={<DiaryNew />} />
    <Route path={`${PATHS.diary}/:id`} element={<DiaryDetail />} />
    <Route path={`${PATHS.diary}/:id/modify`} element={<DiaryModify />} />
  </>
);
