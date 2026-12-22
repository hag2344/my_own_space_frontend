const STATE_COOKIE = "oauth_state";
const STATE_MAX_AGE = 600; // 초. 카카오 로그인 화면에 머무를 수 있는 시간

const WITHDRAW_PREFIX = "withdraw."; // 서버도 같은 머리말을 확인한다 (AuthController)

const randomHex = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");

/**
 * 카카오 로그인 주소를 만든다. 로그인 버튼을 누를 때마다 새로 부른다.
 * 일회용 값(state)을 주소와 쿠키에 함께 넣고, 돌아왔을 때 서버가 둘이 같은지 확인한다.
 * → 다른 사람이 만든 로그인 주소를 열어도 그 사람 계정으로 로그인되지 않는다.
 *
 * withdraw: 탈퇴 전 본인 확인용. 카카오에 이미 로그인돼 있어도 다시 로그인하게 하고,
 * 돌아왔을 때 일반 로그인과 구분할 수 있게 state 에 표시한다.
 */
export const createKakaoLoginUrl = ({ withdraw = false } = {}) => {
  const state = (withdraw ? WITHDRAW_PREFIX : "") + randomHex();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${STATE_COOKIE}=${state}; Path=/api/auth/kakao; Max-Age=${STATE_MAX_AGE}; SameSite=Lax${secure}`;

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_KAKAO_REST_API_KEY,
    redirect_uri: import.meta.env.VITE_KAKAO_REDIRECT_URI,
    response_type: "code",
    state,
    ...(withdraw && { prompt: "login" }),
  });
  return `https://kauth.kakao.com/oauth/authorize?${params}`;
};

/** 탈퇴 확인을 마치고 돌아온 state 인지 */
export const isWithdrawState = (state) =>
  state?.startsWith(WITHDRAW_PREFIX) ?? false;
