import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createKakaoLoginUrl } from "./kakaoLogin";

describe("createKakaoLoginUrl (로그인 CSRF 방지용 state)", () => {
  let cookies;

  beforeEach(() => {
    cookies = [];
    vi.spyOn(document, "cookie", "set").mockImplementation((v) => cookies.push(v));
    vi.stubEnv("VITE_KAKAO_REST_API_KEY", "rest-key");
    vi.stubEnv("VITE_KAKAO_REDIRECT_URI", "https://front.example/oauth/kakao");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("카카오 로그인 주소를 만든다", () => {
    const url = new URL(createKakaoLoginUrl());

    expect(url.origin + url.pathname).toBe("https://kauth.kakao.com/oauth/authorize");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "rest-key",
      redirect_uri: "https://front.example/oauth/kakao",
      response_type: "code",
    });
  });

  it("추측할 수 없는 state 를 주소와 쿠키에 똑같이 넣는다", () => {
    const state = new URL(createKakaoLoginUrl()).searchParams.get("state");

    expect(state).toMatch(/^[0-9a-f]{32}$/);
    expect(cookies).toHaveLength(1);
    expect(cookies[0]).toContain(`oauth_state=${state};`);
    expect(cookies[0]).toContain("Path=/api/auth/kakao");
    expect(cookies[0]).toContain("SameSite=Lax");
  });

  it("탈퇴 확인용 주소는 state 로 구분하고, 카카오에 다시 로그인하게 한다", () => {
    const params = new URL(createKakaoLoginUrl({ withdraw: true })).searchParams;

    expect(params.get("state")).toMatch(/^withdraw\.[0-9a-f]{32}$/);
    expect(cookies[0]).toContain(`oauth_state=${params.get("state")};`);
    expect(params.get("prompt")).toBe("login");
    expect(new URL(createKakaoLoginUrl()).searchParams.has("prompt")).toBe(false);
  });

  it("로그인할 때마다 새 state 를 쓴다", () => {
    const stateOf = (url) => new URL(url).searchParams.get("state");
    expect(stateOf(createKakaoLoginUrl())).not.toBe(stateOf(createKakaoLoginUrl()));
  });
});
