const STATE_COOKIE = "oauth_state";
const STATE_MAX_AGE = 600; // 초. 카카오 로그인 화면에 머무를 수 있는 시간

const randomHex = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");

/**
 * 카카오 로그인 주소를 만든다. 로그인 버튼을 누를 때마다 새로 부른다.
 * 일회용 값(state)을 주소와 쿠키에 함께 넣고, 돌아왔을 때 서버가 둘이 같은지 확인한다.
 * → 다른 사람이 만든 로그인 주소를 열어도 그 사람 계정으로 로그인되지 않는다.
 */
export const createKakaoLoginUrl = () => {
  const state = randomHex();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${STATE_COOKIE}=${state}; Path=/api/auth/kakao; Max-Age=${STATE_MAX_AGE}; SameSite=Lax${secure}`;

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_KAKAO_REST_API_KEY,
    redirect_uri: import.meta.env.VITE_KAKAO_REDIRECT_URI,
    response_type: "code",
    state,
  });
  return `https://kauth.kakao.com/oauth/authorize?${params}`;
};
