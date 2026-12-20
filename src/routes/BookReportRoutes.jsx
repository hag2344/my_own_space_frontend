import { lazy } from "react";
import { Route } from "react-router-dom";

// 화면을 열 때 그 화면의 파일만 내려받는다
const BookReport = lazy(() => import("../pages/BookReport/BookReport"));
const BookReportDetail = lazy(() => import("../pages/BookReport/BookReportDetail"));
const BookReportModify = lazy(() => import("../pages/BookReport/BookReportModify"));
const BookReportNew = lazy(() => import("../pages/BookReport/BookReportNew"));

export const BookReportRoutes = (
  <>
    <Route path="/bookreport" element={<BookReport />} />
    <Route path="/bookreport/new" element={<BookReportNew />} />
    <Route path="/bookreport/:id" element={<BookReportDetail />} />
    <Route path="/bookreport/:id/modify" element={<BookReportModify />} />
  </>
);
