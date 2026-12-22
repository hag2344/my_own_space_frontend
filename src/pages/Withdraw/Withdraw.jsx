import "./Withdraw.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createKakaoLoginUrl } from "../../utils/kakaoLogin";

const CONFIRM_TEXT = "탈퇴합니다";

const Withdraw = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const confirmed = text.trim() === CONFIRM_TEXT;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!confirmed) return;
    // 카카오에서 본인 확인을 마치면 KakaoCallback 이 실제 탈퇴를 요청한다
    window.location.assign(createKakaoLoginUrl({ withdraw: true }));
  };

  return (
    <form className="Withdraw" onSubmit={handleSubmit}>
      <h3>탈퇴하면 아래 내용이 바로 삭제됩니다</h3>
      <ul>
        <li>일정, 일기, 내 추억, 독서 기록</li>
        <li>올린 이미지</li>
        <li>닉네임과 프로필 이미지, 카카오 연결</li>
      </ul>
      <p className="withdraw_warning">
        삭제한 내용은 되돌릴 수 없습니다. 다시 가입해도 복구되지 않습니다.
      </p>

      <label htmlFor="withdraw_confirm">
        계속하려면 <strong>{CONFIRM_TEXT}</strong> 를 입력해 주세요.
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
          className="Button Button_Basic"
          onClick={() => navigate("/")}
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
