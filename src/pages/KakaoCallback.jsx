import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { isWithdrawState } from "../utils/kakaoLogin";
import { PATHS } from "../config/paths";

const WITHDRAW_TIMEOUT = 40000; // 카카오 확인과 삭제까지 기다리는 시간

const login = async ({ code, state, navigate }) => {
  // code 없으면 로그인 페이지로 이동
  if (!code) {
    navigate(PATHS.login, { replace: true });
    return;
  }

  try {
    // 서버가 state 를 확인한 뒤 HttpOnly 쿠키(token)를 내려준다
    const res = await api.get("/auth/kakao", { params: { code, state } });

    if (!res.data.success) {
      alert(res.data.message);
      navigate(PATHS.login, { replace: true });
      return;
    }

    navigate(PATHS.me, { replace: true });
  } catch (err) {
    console.error("카카오 로그인 오류:", err);
    alert(err.response?.data?.message || "로그인 실패");
    navigate(PATHS.login, { replace: true });
  }
};

const withdraw = async ({ code, state, navigate }) => {
  // 카카오 화면에서 취소한 경우
  if (!code) {
    navigate(PATHS.withdraw, { replace: true });
    return;
  }

  try {
    // 카카오에 다녀오는 동안 access 토큰이 만료됐을 수 있다. 쓰기 요청은 자동으로
    // 다시 보내지 않으므로, 읽기 요청으로 먼저 갱신해 둔다 (axios.js)
    await api.get("/user/me");
    await api.post(
      "/auth/kakao/withdraw",
      { code, state },
      { timeout: WITHDRAW_TIMEOUT }
    );

    alert("탈퇴가 완료되었습니다. 이용해 주셔서 감사합니다.");
    navigate(PATHS.login, { replace: true });
  } catch (err) {
    console.error("회원 탈퇴 오류:", err);
    const message = err.response?.data?.message;

    if (err.response?.status === 401) {
      alert("로그인이 만료되었습니다. 다시 로그인한 뒤 탈퇴해 주세요.");
      navigate(PATHS.login, { replace: true });
    } else if (message) {
      alert(message);
      navigate(PATHS.withdraw, { replace: true });
    } else {
      // 서버의 답을 받지 못했으므로 탈퇴됐는지 알 수 없다
      alert(
        "탈퇴 결과를 확인하지 못했습니다. 글이 그대로 보이면 탈퇴되지 않은 것이니 다시 시도해 주세요."
      );
      navigate(PATHS.me, { replace: true });
    }
  }
};

const KakaoCallback = () => {
  const navigate = useNavigate();
  const isWithdraw = isWithdrawState(
    new URL(window.location.href).searchParams.get("state")
  );

  useEffect(() => {
    const params = new URL(window.location.href).searchParams;
    const args = {
      code: params.get("code"),
      state: params.get("state"),
      navigate,
    };

    if (isWithdrawState(args.state)) withdraw(args);
    else login(args);
  }, [navigate]);

  return <div>{isWithdraw ? "탈퇴 처리 중..." : "로그인 처리 중..."}</div>;
};

export default KakaoCallback;
