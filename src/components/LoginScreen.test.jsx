import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw/server";
import { fail, ok } from "../test/msw/handlers";
import { createKakaoLoginUrl } from "../utils/kakaoLogin";
import LoginScreen from "./LoginScreen";

vi.mock("../utils/kakaoLogin", async (original) => ({
  ...(await original()),
  createKakaoLoginUrl: vi.fn(() => "#kakao"),
}));

const open = () => {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/me" element={<p>내 공간</p>} />
      </Routes>
    </MemoryRouter>
  );
  return userEvent.setup();
};
const button = (name) => screen.getByRole("button", { name });
const demoButton = () => button("테스트 계정으로 둘러보기");

describe("로그인 화면", () => {
  afterEach(() => {
    window.location.hash = "";
    createKakaoLoginUrl.mockClear();
  });

  it("로그인을 누르면 로그인 방법을 고를 수 있고, 뒤로 돌아갈 수 있다", async () => {
    const user = open();
    expect(screen.queryByRole("button", { name: "카카오 로그인" })).not.toBeInTheDocument();

    await user.click(button("로그인"));
    expect(button("카카오 로그인")).toHaveFocus();
    expect(demoButton()).toBeInTheDocument();
    expect(screen.getByText(/24시간 뒤에 지워집니다/)).toBeInTheDocument();

    await user.click(button("뒤로"));
    expect(button("로그인")).toBeInTheDocument();
  });

  it("카카오 로그인을 누르면 카카오로 이동한다", async () => {
    const user = open();
    await user.click(button("로그인"));
    await user.click(button("카카오 로그인"));

    expect(createKakaoLoginUrl).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toBe("#kakao");
  });

  it("테스트 계정으로 들어가면 내 공간이 열린다. 여러 번 눌러도 한 번만 요청한다", async () => {
    let calls = 0;
    server.use(
      http.post("/api/auth/demo", async () => {
        calls += 1;
        await new Promise((r) => setTimeout(r, 30));
        return ok();
      })
    );
    const user = open();
    await user.click(button("로그인"));
    await user.dblClick(demoButton());

    expect(await screen.findByText("내 공간")).toBeInTheDocument();
    expect(calls).toBe(1);
  });

  it.each([
    ["서버가 이유를 알려주면 그대로", () => fail(503, "잠시 뒤에 다시 시도해 주세요."), "잠시 뒤에 다시 시도해 주세요."],
    ["답을 받지 못하면 안내 문구를", () => HttpResponse.error(), /서버에 연결하지 못했어요/],
  ])("실패하면 %s 보여주고 다시 누를 수 있다", async (_, respond, message) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    server.use(http.post("/api/auth/demo", respond));
    const user = open();
    await user.click(button("로그인"));
    await user.click(demoButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(demoButton()).toBeEnabled();
  });
});
