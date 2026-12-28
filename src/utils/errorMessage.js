/**
 * 요청이 실패했을 때 보여줄 문구를 고른다.
 * 서버가 알려준 이유 → 화면 코드가 직접 만든 오류의 문구 → 준비한 문구(fallback) 순서.
 * axios 가 만든 영어 문구("Request failed with status code 400")는 보여주지 않는다.
 */
export const errorMessage = (err, fallback) => {
  // 로그인 만료는 axios.js 가 따로 안내한다
  if (err?.response) {
    return (err.response.status !== 401 && err.response.data?.message) || fallback;
  }
  if (err?.isAxiosError) return fallback;
  return err?.message || fallback;
};
