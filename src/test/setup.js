// 모든 테스트 파일보다 먼저 실행되는 공통 설정
import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "./msw/server";

// MSW: 테스트에서 실제 백엔드 대신 가짜 API 응답을 돌려준다.
// 정의되지 않은 API를 호출하면 테스트를 실패시켜서 빠뜨린 mock을 바로 알 수 있게 한다.
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.restoreAllMocks();
});

afterAll(() => server.close());
