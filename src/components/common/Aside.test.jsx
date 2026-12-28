import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { http } from "msw";
import { server } from "../../test/msw/server";
import { ok } from "../../test/msw/handlers";
import Aside from "./Aside";

const open = () =>
  render(
    <MemoryRouter>
      <Aside />
    </MemoryRouter>
  );

describe("사이드 메뉴", () => {
  it("테스트 계정이면 언제 지워지는지 알리고, 회원 탈퇴는 보여주지 않는다", async () => {
    server.use(
      http.get("/api/user/me", () => ok({ nickname: "테스트 계정", demoExpiresAt: "2026-12-29T02:30:00Z" }))
    );
    open();

    expect(await screen.findByText(/12월 29일.*11:30.*지워집니다/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "회원 탈퇴" })).not.toBeInTheDocument();
  });

  it("일반 회원에게는 지워진다는 안내 없이 회원 탈퇴를 보여준다", async () => {
    open();

    expect(await screen.findByText("tester")).toBeInTheDocument();
    expect(screen.queryByText(/지워집니다/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "회원 탈퇴" })).toBeInTheDocument();
  });
});
