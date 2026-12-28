import "./LoginScreen.css";
import api from "../api/axios";
import { createKakaoLoginUrl } from "../utils/kakaoLogin";
import { errorMessage } from "../utils/errorMessage";
import { PATHS } from "../config/paths";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const DEMO_TIMEOUT = 60000; // 쉬고 있던 서버가 깨어나는 시간까지 기다린다

/** 로그인 방법 고르기. 구글 같은 방법을 추가할 때는 여기에 버튼을 넣는다 */
const LoginChoices = ({ onBack }) => {
  const navigate = useNavigate();
  const [isEntering, setIsEntering] = useState(false);
  const [error, setError] = useState("");
  const enteringRef = useRef(false);

  const enterDemo = async () => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    setIsEntering(true);
    setError("");

    try {
      await api.post("/auth/demo", null, { timeout: DEMO_TIMEOUT });
      navigate(PATHS.me, { replace: true });
    } catch (err) {
      console.error("테스트 계정 로그인 오류:", err);
      setError(
        errorMessage(err, "서버에 연결하지 못했어요. 잠시 뒤에 다시 시도해 주세요.")
      );
      setIsEntering(false);
      enteringRef.current = false;
    }
  };

  return (
    <>
      <h4>로그인 방법을 골라 주세요</h4>
      <button
        type="button"
        className="kakao_login"
        autoFocus
        disabled={isEntering}
        onClick={() => window.location.assign(createKakaoLoginUrl())}
      >
        <img src="/kakao_login_medium_wide.png" alt="카카오 로그인" />
      </button>
      <button
        type="button"
        className="demo_login"
        disabled={isEntering}
        onClick={enterDemo}
      >
        {isEntering ? "들어가는 중..." : "테스트 계정으로 둘러보기"}
      </button>
      <p className="demo_note">
        가입 없이 써 볼 수 있어요. 나만 보이는 계정이고, 쓴 글은 24시간 뒤에
        지워집니다.
      </p>
      {error && (
        <p className="login_error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="login_back"
        disabled={isEntering}
        onClick={onBack}
      >
        뒤로
      </button>
    </>
  );
};

const LoginScreen = () => {
  const [serverState, setServerState] = useState("OFF");
  const [isChoosing, setIsChoosing] = useState(false);

  useEffect(() => {
    const fetchServerState = async () => {
      try {
        const res = await api.get("/auth/server/state");
        setServerState(res.data); // ON
      } catch (err) {
        console.error("서버 상태 정보 불러오기 실패:", err);
      }
    };
    fetchServerState();
  }, []);

  return (
    <div className="LoginWrapper">
      <h2>나만의 공간</h2>
      <div className="LoginScreen">
        <section className="left_section">
          <img src="/loginBackground.jpg" alt="" />
        </section>
        <section className="right_section">
          {isChoosing ? (
            <LoginChoices onBack={() => setIsChoosing(false)} />
          ) : (
            <>
              <h4>일기, 추억, 독서 기록을 한곳에</h4>
              <button
                type="button"
                className="login_start"
                onClick={() => setIsChoosing(true)}
              >
                로그인
              </button>
            </>
          )}
        </section>
      </div>
      <div className="server_on_off">
        <div>
          - 서버 <span className={`server_${serverState}`}>{serverState}</span>{" "}
          -
        </div>
        <div>※ 로그인 실패 시 다시시도 해주세요.</div>
        <p className="login-notice">
          ℹ️ 무료 배포 환경 특성상 첫 접속 시 로딩이 지연될 수 있습니다.
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
