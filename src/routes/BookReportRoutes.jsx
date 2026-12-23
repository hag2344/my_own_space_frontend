import { lazy } from "react";
import { Route } from "react-router-dom";
import { PATHS } from "../config/paths";

// 화면을 열 때 그 화면의 파일만 내려받는다
const BookReport = lazy(() => import("../pages/BookReport/BookReport"));
const BookReportDetail = lazy(() => import("../pages/BookReport/BookReportDetail"));
const BookReportModify = lazy(() => import("../pages/BookReport/BookReportModify"));
const BookReportNew = lazy(() => import("../pages/BookReport/BookReportNew"));

export const BookReportRoutes = (
  <>
    <Route path={PATHS.bookreport} element={<BookReport />} />
    <Route path={`${PATHS.bookreport}/new`} element={<BookReportNew />} />
    <Route path={`${PATHS.bookreport}/:id`} element={<BookReportDetail />} />
    <Route path={`${PATHS.bookreport}/:id/modify`} element={<BookReportModify />} />
  </>
);
