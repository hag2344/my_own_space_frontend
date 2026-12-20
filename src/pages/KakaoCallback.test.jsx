import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http } from "msw";
import { server } from "../test/msw/server";
import { fail, ok } from "../test/msw/handlers";
import KakaoCallback from "./KakaoCallback";

const open = (search) => {
  window.history.replaceState(null, "", `/oauth/kakao${search}`);
  render(
    <MemoryRouter initialEntries={["/oauth/kakao"]}>
      <Routes>
        <Route path="/oauth/kakao" element={<KakaoCallback />} />
        <Route path="/" element={<p>홈 화면</p>} />
        <Route path="/login" element={<p>로그인 화면</p>} />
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
