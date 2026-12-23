import { describe, expect, it } from "vitest";
import config from "../../vercel.json";

// vercel.json 의 source 는 여기서 쓰는 범위에서는 정규식과 같다
const matches = (source, path) => new RegExp(`^${source}$`).test(path);
const cacheOf = (path) =>
  config.headers
    .filter((h) => matches(h.source, path))
    .flatMap((h) => h.headers)
    .filter((h) => h.key === "Cache-Control")
    .map((h) => h.value);
const headersOf = (path) =>
  Object.fromEntries(
    config.headers
      .filter((h) => matches(h.source, path))
      .flatMap((h) => h.headers)
      .map((h) => [h.key, h.value])
  );
const rewriteOf = (path) =>
  config.rewrites.find((r) => matches(r.source, path))?.destination;

describe("vercel.json", () => {
  it("해시가 붙은 /assets 파일만 장기 캐시하고 나머지는 매번 확인한다", () => {
    expect(cacheOf("/assets/index-abc123.js")).toEqual(["public, max-age=31536000, immutable"]);
    expect(cacheOf("/")).toEqual(["no-cache"]);
    expect(cacheOf("/schedule")).toEqual(["no-cache"]);
    expect(cacheOf("/favicon.svg")).toEqual(["no-cache"]);
  });

  it("화면 주소는 index.html 로, API 는 백엔드로 보낸다", () => {
    expect(rewriteOf("/mymemory/3/modify")).toBe("/");
    expect(rewriteOf("/api/schedule")).toContain("onrender.com");
    expect(rewriteOf("/api/keep-alive-vercel")).toBe("/api/keep-alive-vercel");
  });

  it("모든 주소에 보안 헤더를 붙인다", () => {
    for (const path of ["/", "/schedule", "/assets/index-abc123.js"]) {
      const headers = headersOf(path);
      expect(headers["X-Content-Type-Options"]).toBe("nosniff");
      expect(headers["X-Frame-Options"]).toBe("DENY");
      expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["Permissions-Policy"]).toContain("camera=()");
      expect(headers["Content-Security-Policy"]).toBeTruthy();
    }
  });

  it("CSP: 스크립트는 우리 서버 파일만, 다른 사이트에 끼워 넣기는 금지", () => {
    const csp = Object.fromEntries(
      (headersOf("/")["Content-Security-Policy"] ?? "").split("; ").map((d) => {
        const [name, ...values] = d.split(" ");
        return [name, values.join(" ")];
      })
    );
    expect(csp["default-src"]).toBe("'self'");
    expect(csp["script-src"]).toBe("'self'");
    expect(csp["object-src"]).toBe("'none'");
    expect(csp["base-uri"]).toBe("'none'");
    expect(csp["frame-ancestors"]).toBe("'none'");
  });

  it("없는 /assets 파일에 index.html 을 주지 않는다 (HTML 이 JS 로 장기 캐시되는 것 방지)", () => {
    expect(rewriteOf("/assets/old-chunk.js")).toBeUndefined();
  });
});
