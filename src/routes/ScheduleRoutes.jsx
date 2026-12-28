import { lazy } from "react";
import { Route } from "react-router-dom";
import { PATHS } from "../config/paths";

// 화면을 열 때 그 화면의 파일만 내려받는다
const Schedule = lazy(() => import("../pages/Schedule/Schedule"));

export const ScheduleRoutes = (
  <>
    <Route path={PATHS.schedule} element={<Schedule />} />
  </>
);
