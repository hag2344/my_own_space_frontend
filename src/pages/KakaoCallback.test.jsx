import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw/server";
import { fail, ok } from "../test/msw/handlers";
import KakaoCallback from "./KakaoCallback";

const open = (search) => {
  window.history.replaceState(null, "", `/oauth/kakao${search}`);
  render(
    <MemoryRouter initialEntries={["/oauth/kakao"]}>
      <Routes>
        <Route path="/oauth/kakao" element={<KakaoCallback />} />
        <Route path="/me" element={<p>홈 화면</p>} />
        <Route path="/login" element={<p>로그인 화면</p>} />
        <Route path="/me/withdraw" element={<p>탈퇴 화면</p>} />
      </Routes>
    </MemoryRouter>
  );
};

describe("KakaoCallback", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("카카오가 돌려준 code 와 state 를 함께 서버로 보내 확인받는다", async () => {
    let sent;
    server.use(
      http.get("/api/auth/kakao", ({ request }) => {
        sent = Object.fromEntries(new URL(request.url).searchParams);
        return ok();
      })
    );

    open("?code=abc&state=xyz");

    expect(await screen.findByText("홈 화면")).toBeInTheDocument();
    expect(sent).toEqual({ code: "abc", state: "xyz" });
  });

  it("서버가 state 를 거부하면 이유를 알리고 로그인 화면으로 간다", async () => {
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    server.use(http.get("/api/auth/kakao", () => fail(400, "다시 로그인해 주세요.")));

    open("?code=attacker");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
    expect(alertSpy).toHaveBeenCalledWith("다시 로그인해 주세요.");
  });

  it("카카오에서 취소하면(code 없음) 로그인 화면으로 간다", async () => {
    open("?error=access_denied&state=xyz");
    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
  });
});

describe("KakaoCallback (탈퇴 확인에서 돌아온 경우)", () => {
  let alertSpy;
  let loginCalled;

  beforeEach(() => {
    alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    loginCalled = false;
    server.use(
      http.get("/api/auth/kakao", () => {
        loginCalled = true;
        return ok();
      })
    );
  });
  afterEach(() => {
    expect(loginCalled).toBe(false);
    window.history.replaceState(null, "", "/");
  });

  it("로그인 대신 탈퇴를 요청하고, 끝나면 로그인 화면으로 간다", async () => {
    let sent;
    server.use(
      http.post("/api/auth/kakao/withdraw", async ({ request }) => {
        sent = await request.json();
        return ok();
      })
    );

    open("?code=abc&state=withdraw.xyz");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
    expect(sent).toEqual({ code: "abc", state: "withdraw.xyz" });
    expect(alertSpy).toHaveBeenCalledWith("탈퇴가 완료되었습니다. 이용해 주셔서 감사합니다.");
  });

  it("access 토큰이 만료됐으면 갱신한 뒤 탈퇴를 한 번만 요청한다", async () => {
    const calls = [];
    let refreshed = false;
    server.use(
      http.get("/api/user/me", () => (refreshed ? ok({}) : fail(401))),
      http.get("/api/auth/refresh", () => {
        refreshed = true;
        return ok();
      }),
      http.post("/api/auth/kakao/withdraw", () => {
        calls.push(refreshed);
        return ok();
      })
    );

    open("?code=abc&state=withdraw.xyz");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
    expect(calls).toEqual([true]);
  });

  it("서버가 거부하면 이유를 알리고 탈퇴 화면으로 돌아간다", async () => {
    server.use(http.post("/api/auth/kakao/withdraw", () => fail(400, "다른 카카오 계정입니다.")));

    open("?code=abc&state=withdraw.xyz");

    expect(await screen.findByText("탈퇴 화면")).toBeInTheDocument();
    expect(alertSpy).toHaveBeenCalledWith("다른 카카오 계정입니다.");
  });

  it("응답을 받지 못하면 탈퇴됐다고 단정하지 않는다", async () => {
    server.use(http.post("/api/auth/kakao/withdraw", () => HttpResponse.error()));

    open("?code=abc&state=withdraw.xyz");

    expect(await screen.findByText("홈 화면")).toBeInTheDocument();
    expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining("결과를 확인하지 못했습니다"));
  });

  it("카카오에서 취소하면 탈퇴 화면으로 돌아간다", async () => {
    open("?error=access_denied&state=withdraw.xyz");
    expect(await screen.findByText("탈퇴 화면")).toBeInTheDocument();
  });
});
