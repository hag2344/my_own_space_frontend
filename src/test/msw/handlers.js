import { http, HttpResponse } from "msw";

// 백엔드 공통 응답 형식: { success, data, message }
export const ok = (data = null, message = null) =>
  HttpResponse.json({ success: true, data, message });

export const fail = (status, message = "error") =>
  HttpResponse.json({ success: false, data: null, message }, { status });

// 기본 핸들러: "로그인된 사용자" 상태. 테스트마다 server.use(...)로 덮어쓴다.
export const handlers = [
  http.get("/api/auth/check", () => ok()),
  http.get("/api/auth/server/state", () => HttpResponse.text("ON")),
  http.get("/api/user/me", () => ok({ nickname: "tester", profileImage: null })),
];
