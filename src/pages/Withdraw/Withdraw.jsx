import "./Withdraw.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { createKakaoLoginUrl } from "../../utils/kakaoLogin";
import { PATHS } from "../../config/paths";
import { formatDemoExpiry } from "../../utils/dateFormat";

const CONFIRM_TEXT = "탈퇴합니다";

const Withdraw = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [user, setUser] = useState({});
  const { nickname, demoExpiresAt } = user;
  const confirmed = text.trim() === CONFIRM_TEXT;

  useEffect(() => {
    let active = true;
    api
      .get("/user/me")
      .then((res) => active && setUser(res.data.data || {}))
      // 닉네임은 안내용이므로 불러오지 못해도 탈퇴는 할 수 있다
      .catch((err) => console.error("사용자 정보 불러오기 실패:", err));
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!confirmed) return;
    // 카카오에서 본인 확인을 마치면 KakaoCallback 이 실제 탈퇴를 요청한다
    window.location.assign(createKakaoLoginUrl({ withdraw: true }));
  };

  if (demoExpiresAt) {
    return (
      <div className="Withdraw">
        <h3>테스트 계정은 탈퇴하지 않아도 됩니다</h3>
        <p>{formatDemoExpiry(demoExpiresAt)}에 쓴 글과 함께 저절로 지워집니다.</p>
        <div className="withdraw_actions">
          <button
            type="button"
            className="Button withdraw_cancel"
            onClick={() => navigate(PATHS.me)}
          >
            홈으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="Withdraw" onSubmit={handleSubmit}>
      <h3>{nickname ? `${nickname} 님의 계정을 탈퇴합니다` : "계정을 탈퇴합니다"}</h3>
      <p>탈퇴하면 아래 내용이 바로 삭제됩니다.</p>
      <ul>
        <li>일정, 일기, 내 추억, 독서 기록</li>
        <li>올린 이미지</li>
        <li>닉네임과 프로필 이미지, 카카오 연결</li>
      </ul>
      <p className="withdraw_warning">
        삭제한 내용은 되돌릴 수 없습니다. 다시 가입해도 복구되지 않습니다.
      </p>

      <label htmlFor="withdraw_confirm">
        계속하려면 아래 칸에 <strong>{CONFIRM_TEXT}</strong>라고 입력해 주세요.
      </label>
      <input
        id="withdraw_confirm"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={CONFIRM_TEXT}
        autoComplete="off"
      />
      <p>본인 확인을 위해 카카오에 한 번 더 로그인합니다.</p>

      <div className="withdraw_actions">
        <button
          type="button"
          className="Button withdraw_cancel"
          onClick={() => navigate(PATHS.me)}
        >
          취소
        </button>
        <button type="submit" className="Button Button_Del" disabled={!confirmed}>
          카카오로 확인하고 탈퇴
        </button>
      </div>
    </form>
  );
};

export default Withdraw;
