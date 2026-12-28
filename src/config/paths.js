/**
 * 화면 주소 모음. 화면 주소는 문자열로 직접 쓰지 않고 여기서 가져다 쓴다.
 * (src/api 의 주소는 백엔드 API 주소라 이것과 관계없다)
 *
 * 로그인한 회원 본인만 보는 화면은 모두 /me 아래에 둔다. "/" 는 앞으로 공개 홈이 쓸 자리다.
 */
export const PATHS = {
  login: "/login",
  kakaoCallback: "/oauth/kakao", // 카카오와 백엔드에 등록된 주소라 바꾸면 로그인이 안 된다
  me: "/me",
  schedule: "/me/schedule",
  diary: "/me/diary",
  mymemory: "/me/mymemory",
  bookreport: "/me/bookreport",
  mymovielist: "/me/mymovielist",
  withdraw: "/me/withdraw",
};

/** /me 로 옮기기 전의 주소. 즐겨찾기나 공유된 링크가 계속 열리게 새 주소로 넘긴다. */
export const LEGACY_PATHS = [
  "/schedule",
  "/diary",
  "/mymemory",
  "/bookreport",
  "/mymovielist",
  "/withdraw",
];
