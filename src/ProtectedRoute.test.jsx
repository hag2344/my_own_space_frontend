import { afterEach, describe, expect, it, vi } from "vitest";
import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";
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

// 서버가 답을 못 한 것과 로그인이 안 된 것은 다르다. 401 일 때만 로그인 화면으로 보낸다.
describe("ProtectedRoute - 서버가 답하지 못할 때", () => {
  const useFastClock = () => vi.useFakeTimers({ shouldAdvanceTime: true });
  const pass = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));

  // 자동 재시도를 모두 써서 안내 화면이 나올 때까지 기다린다
  const waitForNotice = async () => {
    for (let i = 0; i < 10 && !screen.queryByRole("alert"); i += 1) await pass(3000);
    return screen.getByRole("alert");
  };

  afterEach(() => vi.useRealTimers());

  it.each([
    ["서버 오류(500)", () => fail(500)],
    ["서버가 꺼져 있음(502)", () => fail(502)],
    ["네트워크 끊김", () => HttpResponse.error()],
    ["API 가 아닌 응답(200 HTML)", () => HttpResponse.html("<html></html>")],
  ])("%s: 로그인 화면으로 보내지 않고 다시 시도할 수 있게 안내한다", async (_, respond) => {
    useFastClock();
    let refreshCalls = 0;
    server.use(
      http.get("/api/auth/check", respond),
      http.get("/api/auth/refresh", () => {
        refreshCalls += 1;
        return ok();
      })
    );

    renderAt("/diary");

    expect(await waitForNotice()).toHaveTextContent("서버에 연결하지 못했어요");
    expect(screen.getByRole("button", { name: "다시 시도" })).toBeInTheDocument();
    expect(screen.queryByText("로그인 화면")).not.toBeInTheDocument();
    expect(refreshCalls).toBe(0);
  });

  it("잠깐 실패한 것이면 자동으로 다시 확인해서 원래 화면을 보여준다", async () => {
    useFastClock();
    server.use(
      http.get("/api/auth/check", () => fail(502), { once: true }),
      http.get("/api/auth/check", () => ok())
    );

    renderAt("/diary");
    await pass(4000);

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
  });

  it("자동 재시도는 정해진 횟수(처음 포함 4번)에서 멈춘다", async () => {
    useFastClock();
    let checkCalls = 0;
    server.use(
      http.get("/api/auth/check", () => {
        checkCalls += 1;
        return fail(502);
      })
    );

    renderAt("/diary");
    await waitForNotice();
    await pass(60000);

    expect(checkCalls).toBe(4);
  });

  it("다시 시도 버튼을 누르면 새로 확인해서 원래 화면을 보여준다", async () => {
    useFastClock();
    let awake = false;
    server.use(http.get("/api/auth/check", () => (awake ? ok() : fail(502))));

    renderAt("/diary");
    await waitForNotice();
    awake = true;
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
  });

  it("기다리다 서버가 401 로 답하고 refresh 도 401 이면 그때 로그인 화면으로 보낸다", async () => {
    useFastClock();
    server.use(
      http.get("/api/auth/check", () => fail(502), { once: true }),
      http.get("/api/auth/check", () => fail(401)),
      http.get("/api/auth/refresh", () => fail(401))
    );

    renderAt("/diary");
    await pass(4000);

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
  });

  it("refresh 가 서버 오류로 실패한 것은 로그아웃으로 보지 않는다", async () => {
    useFastClock();
    server.use(
      http.get("/api/auth/check", () => fail(401)),
      http.get("/api/auth/refresh", () => fail(500))
    );

    renderAt("/diary");

    await waitForNotice();
    expect(screen.queryByText("로그인 화면")).not.toBeInTheDocument();
  });

  it("응답이 늦어지면 빈 화면 대신 기다려 달라는 안내를 보여준다", async () => {
    useFastClock();
    server.use(http.get("/api/auth/check", () => new Promise(() => {})));

    renderAt("/diary");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    await pass(1500);

    expect(screen.getByRole("status")).toHaveTextContent("서버에 연결하고 있어요");
  });

  it("화면을 떠나면 더 이상 다시 확인하지 않는다", async () => {
    useFastClock();
    let checkCalls = 0;
    server.use(
      http.get("/api/auth/check", () => {
        checkCalls += 1;
        return fail(502);
      })
    );

    const { unmount } = renderAt("/diary");
    await pass(500);
    unmount();
    await pass(30000);

    expect(checkCalls).toBe(1);
  });
});
