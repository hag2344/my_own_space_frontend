import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { refreshSession } from "./api/axios";

/**
 * 로그인 여부 확인.
 * access 토큰이 만료(401)됐으면 refresh 토큰으로 한 번 갱신한 뒤 다시 확인한다.
 * (오래 있다가 다시 접속해도 refresh 토큰이 유효하면 로그인 상태 유지)
 */
const checkLogin = async () => {
  try {
    const res = await api.get("/auth/check");
    return res.data.success === true;
  } catch (error) {
    if (error.response?.status !== 401) throw error;
  }

  await refreshSession();
  const res = await api.get("/auth/check");
  return res.data.success === true;
};

const ProtectedRoute = () => {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    let active = true;

    checkLogin()
      .then((ok) => active && setAuth(ok))
      .catch((error) => {
        // refresh 까지 실패하거나 서버 오류면 로그인 화면으로
        console.error("Auth check failed:", error);
        if (active) setAuth(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (auth === null) return null;

  // 인증 실패 -> 로그인 페이지 이동
  if (!auth) return <Navigate to="/login" replace />;

  // 인증 성공 -> 내부 페이지 렌더링
  return <Outlet />;
};

export default ProtectedRoute;
