import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const KakaoCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      const query = new URL(window.location.href).searchParams;
      const code = query.get("code");
      const state = query.get("state");

      // code 없으면 로그인 페이지로 이동
      if (!code) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        // 서버가 state 를 확인한 뒤 HttpOnly 쿠키(token)를 내려준다
        const res = await api.get("/auth/kakao", { params: { code, state } });

        if (!res.data.success) {
          alert(res.data.message);
          navigate("/login", { replace: true });
          return;
        }

        navigate("/", { replace: true });
      } catch (err) {
        console.error("카카오 로그인 오류:", err);
        alert(err.response?.data?.message || "로그인 실패");
        navigate("/login", { replace: true });
      }
    };

    run();
  }, [navigate]);

  return <div>로그인 처리 중...</div>;
};

export default KakaoCallback;
