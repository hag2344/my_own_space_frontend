import { describe, expect, it } from "vitest";
import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http } from "msw";
import { server } from "./test/msw/server";
import { fail, ok } from "./test/msw/handlers";
import ProtectedRoute from "./ProtectedRoute";

const renderAt = (path, { strict = false } = {}) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div>로그인 화면</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/diary" element={<div>일기 화면</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
    { wrapper: strict ? StrictMode : undefined }
  );

describe("ProtectedRoute", () => {
  it("로그인 확인(/auth/check)이 성공하면 보호된 화면을 보여준다", async () => {
    server.use(http.get("/api/auth/check", () => ok()));

    renderAt("/diary");

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
  });

  it("access 가 만료되고 refresh 도 실패하면 로그인 화면으로 보낸다", async () => {
    server.use(
      http.get("/api/auth/check", () => fail(401, "invalid or expired access token")),
      http.get("/api/auth/refresh", () => fail(401, "invalid or expired refresh token"))
    );

    renderAt("/diary");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
    expect(screen.queryByText("일기 화면")).not.toBeInTheDocument();
  });

  it("다시 접속했을 때 access 는 만료됐어도 refresh 가 유효하면 로그인 상태를 유지한다", async () => {
    let refreshCalls = 0;
    server.use(
      http.get("/api/auth/check", () => fail(401, "invalid or expired access token"), { once: true }),
      http.get("/api/auth/check", () => ok()),
      http.get("/api/auth/refresh", () => {
        refreshCalls += 1;
        return ok(null, "refreshed");
      })
    );

    renderAt("/diary");

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
    expect(refreshCalls).toBe(1);
  });

  it("401 이 아닌 오류(서버 다운 등)에는 refresh 를 시도하지 않고 로그인 화면으로 보낸다", async () => {
    server.use(http.get("/api/auth/check", () => fail(500, "server error")));

    renderAt("/diary");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
  });

  it("확인이 동시에 여러 번 일어나도 refresh 는 한 번만 보낸다 (재사용 감지로 로그아웃되는 것 방지)", async () => {
    let refreshCalls = 0;
    let checkCalls = 0;
    server.use(
      http.get("/api/auth/check", () => {
        checkCalls += 1;
        // StrictMode 로 effect 가 두 번 돌면 처음 두 번의 확인은 모두 만료 상태
        return checkCalls <= 2 ? fail(401) : ok();
      }),
      http.get("/api/auth/refresh", async () => {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return ok(null, "refreshed");
      })
    );

    renderAt("/diary", { strict: true });

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
    expect(refreshCalls).toBe(1);
  });
});
