import { Navigate, Outlet } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import api, { refreshSession } from "./api/axios";
import ServerWait from "./components/common/ServerWait";
import { PATHS } from "./config/paths";

const MAX_TRIES = 4; // 처음 확인 1번 + 자동 재시도 3번
const RETRY_DELAY = 3000;

const requestCheck = async () => {
  const res = await api.get("/auth/check");
  // 배포 중 오류 페이지처럼 API 가 아닌 응답이 200 으로 올 수도 있다
  if (res.data?.success !== true) throw new Error("unexpected /auth/check response");
};

/**
 * 로그인 여부 확인. 로그인 상태면 true, 아니면 false.
 * access 토큰이 만료(401)됐으면 refresh 토큰으로 한 번 갱신한 뒤 다시 확인한다.
 * (오래 있다가 다시 접속해도 refresh 토큰이 유효하면 로그인 상태 유지)
 *
 * 서버가 401 로 답했을 때만 "로그인 안 됨"이다.
 * 서버 오류, 시간 초과, 네트워크 끊김은 로그인 여부를 알 수 없는 것이므로 예외로 넘긴다.
 */
const checkLogin = async () => {
  try {
    await requestCheck();
    return true;
  } catch (error) {
    if (error.response?.status !== 401) throw error;
  }

  try {
    await refreshSession();
    await requestCheck();
    return true;
  } catch (error) {
    if (error.response?.status === 401) return false;
    throw error;
  }
};

const ProtectedRoute = () => {
  // checking: 확인 중, in: 로그인됨, out: 로그인 안 됨, down: 서버가 답하지 못함
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (status !== "checking") return;

    let active = true;
    let timer;

    const run = async (tries) => {
      try {
        const loggedIn = await checkLogin();
        if (active) setStatus(loggedIn ? "in" : "out");
      } catch (error) {
        if (!active) return;
        console.error("Auth check failed:", error);
        if (tries >= MAX_TRIES) setStatus("down");
        else timer = setTimeout(() => run(tries + 1), RETRY_DELAY);
      }
    };
    run(1);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [status]);

  const retry = useCallback(() => setStatus("checking"), []);

  if (status === "in") return <Outlet />;
  if (status === "out") return <Navigate to={PATHS.login} replace />;

  return <ServerWait failed={status === "down"} onRetry={retry} />;
};

export default ProtectedRoute;
