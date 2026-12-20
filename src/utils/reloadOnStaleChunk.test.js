import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleChunkError } from "./reloadOnStaleChunk";

/** 새 버전 배포 후, 열려 있던 탭이 사라진 옛 화면 파일을 요청할 때의 처리 */
describe("handleChunkError", () => {
  let reload;
  const fire = async (now, payload) => {
    const event = new Event("vite:preloadError", { cancelable: true });
    event.payload = payload;
    await handleChunkError(event, { reload, now });
    return event;
  };

  beforeEach(() => {
    reload = vi.fn();
    sessionStorage.clear();
  });
  afterEach(() => sessionStorage.clear());

  it("화면 파일을 못 받으면 새로고침해서 새 버전을 받는다", async () => {
    const event = await fire(100_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("새로고침 직후에도 실패하면 무한 새로고침하지 않는다", async () => {
    await fire(100_000);
    const event = await fire(105_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(false);
  });

  it("한참 뒤 다음 배포에서는 다시 새로고침한다", async () => {
    await fire(100_000);
    await fire(200_000);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("브라우저에 저장된 실패 응답(404)을 새로 받은 뒤 새로고침한다 (이전 버전으로 되돌린 경우)", async () => {
    const fetchSpy = vi.spyOn(window, "fetch").mockResolvedValue(new Response(""));
    const url = "https://front.example/assets/Schedule-abc.js";

    await fire(100_000, new TypeError(`Failed to fetch dynamically imported module: ${url}`));

    expect(fetchSpy).toHaveBeenCalledWith(url, expect.objectContaining({ cache: "reload" }));
    expect(fetchSpy.mock.invocationCallOrder[0]).toBeLessThan(reload.mock.invocationCallOrder[0]);
  });

  it("그 요청이 실패해도 새로고침은 한다", async () => {
    vi.spyOn(window, "fetch").mockRejectedValue(new Error("offline"));
    await fire(100_000, new Error("Unable to preload CSS for /assets/Schedule-abc.css"));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
