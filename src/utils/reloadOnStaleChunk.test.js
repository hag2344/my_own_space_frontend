import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleChunkError } from "./reloadOnStaleChunk";

/** 새 버전 배포 후, 열려 있던 탭이 사라진 옛 화면 파일을 요청할 때의 처리 */
describe("handleChunkError", () => {
  let reload;
  const fire = (now) => {
    const event = new Event("vite:preloadError", { cancelable: true });
    handleChunkError(event, { reload, now });
    return event;
  };

  beforeEach(() => {
    reload = vi.fn();
    sessionStorage.clear();
  });
  afterEach(() => sessionStorage.clear());

  it("화면 파일을 못 받으면 새로고침해서 새 버전을 받는다", () => {
    const event = fire(100_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("새로고침 직후에도 실패하면 무한 새로고침하지 않는다", () => {
    fire(100_000);
    const event = fire(105_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(false);
  });

  it("한참 뒤 다음 배포에서는 다시 새로고침한다", () => {
    fire(100_000);
    fire(200_000);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
