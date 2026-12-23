import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("index.html", "utf8");
const doc = new DOMParser().parseFromString(html, "text/html");
const meta = (key) =>
  doc.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute("content");
const SITE = "https://my-own-space-frontend.vercel.app";

// JPEG 의 SOF 구간에서 가로, 세로를 읽는다
const jpegSize = (path) => {
  const b = readFileSync(path);
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  throw new Error("JPEG 크기를 찾을 수 없습니다");
};

describe("index.html", () => {
  it("한국어 사이트로 알리고 탭 제목을 보여 준다", () => {
    expect(doc.documentElement.lang).toBe("ko");
    expect(doc.title).toBe("나만의 공간");
    expect(doc.querySelectorAll('meta[name="viewport"]')).toHaveLength(1);
  });

  it("링크를 공유하면 제목, 설명, 사이트 이름이 나온다", () => {
    expect(meta("og:type")).toBe("website");
    expect(meta("og:site_name")).toBe("나만의 공간");
    expect(meta("og:title")).toBeTruthy();
    expect(meta("og:url")).toBe(`${SITE}/`);
    expect(meta("og:description")).toBe(meta("description"));
    // 메신저 미리보기는 긴 설명을 자른다
    expect(meta("description").length).toBeLessThanOrEqual(80);
  });

  it("미리보기 그림은 전체 주소로 적고, 적어 둔 크기와 실제 파일이 같다", () => {
    const image = meta("og:image");
    expect(image.startsWith(`${SITE}/`)).toBe(true);
    const size = jpegSize(`public${new URL(image).pathname}`);
    expect(size).toEqual([1200, 630]);
    expect([meta("og:image:width"), meta("og:image:height")].map(Number)).toEqual(size);
    expect(meta("og:image:alt")).toBeTruthy();
    expect(meta("twitter:card")).toBe("summary_large_image");
  });

  it("아이콘 파일이 모두 있다", () => {
    const icons = [...doc.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')];
    expect(icons).toHaveLength(3);
    for (const icon of icons) expect(existsSync(`public${icon.getAttribute("href")}`)).toBe(true);
  });
});
