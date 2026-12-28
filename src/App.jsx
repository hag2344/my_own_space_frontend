import "./App.css";
import { Navigate, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import KakaoCallback from "./pages/KakaoCallback";
import ProtectedRoute from "./ProtectedRoute";
import LegacyRedirect from "./routes/LegacyRedirect";
import { LEGACY_PATHS, PATHS } from "./config/paths";

import {
  ScheduleRoutes,
  DiaryRoutes,
  MyMemoryRoutes,
  BookReportRoutes,
  MyMovieListRoutes,
  WithdrawRoutes,
} from "./routes";

function App() {
  return (
    <>
      <Routes>
        {/* 로그인 & 콜백카카오는 보호되지 않음 */}
        <Route path={PATHS.login} element={<Login />} />
        <Route path={PATHS.kakaoCallback} element={<KakaoCallback />} />

        {/* 로그인한 사용자만 접근 가능 */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={PATHS.me} element={<Home />} />
            {ScheduleRoutes}
            {DiaryRoutes}
            {MyMemoryRoutes}
            {BookReportRoutes}
            {MyMovieListRoutes}
            {WithdrawRoutes}
          </Route>
        </Route>

        {/* 공개 홈을 만들기 전까지 "/" 는 내 공간으로 보낸다 */}
        <Route path="/" element={<Navigate to={PATHS.me} replace />} />
        {LEGACY_PATHS.map((path) => (
          <Route key={path} path={`${path}/*`} element={<LegacyRedirect />} />
        ))}

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
