import { describe, expect, it, vi } from "vitest";
import { http } from "msw";
import { server } from "../test/msw/server";
import { fail, ok } from "../test/msw/handlers";
import api, { refreshSession } from "./axios";

/**
 * axios 응답 인터셉터: access token 만료(401/403) 시 refresh 후 재시도하는 규칙
 */
describe("axios 인터셉터 (토큰 자동 갱신)", () => {
  it("읽기 요청이 401이면 /auth/refresh 를 한 번 호출하고 원래 요청을 재시도한다", async () => {
    let refreshCalls = 0;
    server.use(
      http.get("/api/diary", () => fail(401), { once: true }),
      http.get("/api/diary", () => ok({ items: [] })),
      http.get("/api/auth/refresh", () => {
        refreshCalls += 1;
        return ok(null, "refreshed");
      })
    );

    const res = await api.get("/diary");

    expect(res.data.data).toEqual({ items: [] });
    expect(refreshCalls).toBe(1);
  });

  it("쓰기 요청은 refresh 후에도 자동 재시도하지 않는다 (중복 저장 방지)", async () => {
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    let postCalls = 0;
    server.use(
      http.post("/api/diary", () => {
        postCalls += 1;
        return fail(401);
      }),
      http.get("/api/auth/refresh", () => ok())
    );

    await expect(api.post("/diary", { title: "t" })).rejects.toThrow();

    expect(postCalls).toBe(1);
    expect(alertSpy).toHaveBeenCalled();
  });

  it("refresh 도 실패하면 요청은 실패로 끝난다", async () => {
    server.use(
      http.get("/api/diary", () => fail(401)),
      http.get("/api/auth/refresh", () => fail(401, "refresh token expired"))
    );

    await expect(api.get("/diary")).rejects.toMatchObject({ response: { status: 401 } });
  });

  it("여러 요청이 동시에 401 을 받아도 refresh 는 한 번만 보낸다 (refresh 토큰 재사용 감지 방지)", async () => {
    let refreshCalls = 0;
    server.use(
      http.get("/api/diary", () => fail(401), { once: true }),
      http.get("/api/schedule", () => fail(401), { once: true }),
      http.get("/api/diary", () => ok("diary")),
      http.get("/api/schedule", () => ok("schedule")),
      http.get("/api/auth/refresh", async () => {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return ok(null, "refreshed");
      })
    );

    const [a, b] = await Promise.all([api.get("/diary"), api.get("/schedule"), refreshSession()]);

    expect(a.data.data).toBe("diary");
    expect(b.data.data).toBe("schedule");
    expect(refreshCalls).toBe(1);
  });

  // TDD 대기: 지금은 refresh 실패 시 아무 안내 없이 에러만 남음 (axios.js에 주석 처리된 코드)
  it.todo("refresh 까지 실패하면 로그인 화면(/login)으로 이동시킨다");
});
