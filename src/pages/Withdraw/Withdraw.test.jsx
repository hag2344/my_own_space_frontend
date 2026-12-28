import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http } from "msw";
import { server } from "../../test/msw/server";
import { fail, ok } from "../../test/msw/handlers";
import App from "../../App";
import { createKakaoLoginUrl } from "../../utils/kakaoLogin";

vi.mock("../../utils/kakaoLogin", async (original) => ({
  ...(await original()),
  createKakaoLoginUrl: vi.fn(() => "#kakao"),
}));

const open = async (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  return userEvent.setup();
};
const button = () => screen.findByRole("button", { name: "카카오로 확인하고 탈퇴" });

describe("회원 탈퇴 화면", () => {
  afterEach(() => {
    window.location.hash = "";
    createKakaoLoginUrl.mockClear();
  });

  it("메뉴에서 탈퇴 화면으로 갈 수 있고, 되돌릴 수 없다고 알린다", async () => {
    server.use(http.get("/api/schedule", () => ok([])));
    const user = await open("/me/schedule");

    await user.click(await screen.findByRole("link", { name: "회원 탈퇴" }));

    expect(await screen.findByText(/되돌릴 수 없습니다/, {}, { timeout: 4000 })).toBeInTheDocument();
  });

  it("어느 계정을 탈퇴하는지 닉네임을 보여준다", async () => {
    await open("/me/withdraw");

    expect(
      await screen.findByRole("heading", { name: "tester 님의 계정을 탈퇴합니다" }, { timeout: 4000 })
    ).toBeInTheDocument();
  });

  it("닉네임을 불러오지 못해도 탈퇴할 수 있다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    server.use(http.get("/api/user/me", () => fail(500)));
    await open("/me/withdraw");

    expect(
      await screen.findByRole("heading", { name: "계정을 탈퇴합니다" }, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeEnabled();
  });

  it("테스트 계정은 탈퇴할 필요가 없다고 알린다", async () => {
    server.use(
      http.get("/api/user/me", () => ok({ nickname: "테스트 계정", demoExpiresAt: "2026-12-29T02:30:00Z" }))
    );
    await open("/me/withdraw");

    expect(
      await screen.findByRole("heading", { name: "테스트 계정은 탈퇴하지 않아도 됩니다" }, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("문구를 정확히 입력해야 카카오 확인으로 넘어갈 수 있다", async () => {
    const user = await open("/me/withdraw");

    expect(await screen.findByText(/되돌릴 수 없습니다/, {}, { timeout: 4000 })).toBeInTheDocument();
    expect(await button()).toBeDisabled();

    await user.type(screen.getByRole("textbox"), "탈퇴");
    expect(await button()).toBeDisabled();
    expect(createKakaoLoginUrl).not.toHaveBeenCalled();

    await user.type(screen.getByRole("textbox"), "합니다");
    await user.click(await button());

    expect(createKakaoLoginUrl).toHaveBeenCalledWith({ withdraw: true });
    expect(window.location.hash).toBe("#kakao");
  });
});
