import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import MyMemoryDetailViewer from "./MyMemoryDetailViewer";

const item = (contentHtml) => ({
  id: 1,
  title: "제주 여행",
  contentHtml,
  createdAt: "2026-12-16T09:00:00+09:00",
  updatedAt: null,
});

describe("MyMemoryDetailViewer", () => {
  it("제목과 에디터 HTML 본문을 렌더링한다", () => {
    render(<MyMemoryDetailViewer item={item("<p>바다가 <strong>예뻤다</strong></p>")} />);

    expect(screen.getByRole("heading", { name: "제주 여행" })).toBeInTheDocument();
    expect(screen.getByText("예뻤다").tagName).toBe("STRONG");
  });

  it("본문 HTML의 스크립트성 속성/태그를 제거한다 (XSS 방지)", () => {
    const { container } = render(
      <MyMemoryDetailViewer
        item={item(
          '<img src="x" onerror="alert(1)"><a href="javascript:alert(2)">link</a><script>alert(3)</script>'
        )}
      />
    );

    expect(container.querySelector("img")?.getAttribute("onerror")).toBeNull();
    expect(container.querySelector("a")?.getAttribute("href") ?? "").not.toMatch(/^javascript:/i);
    expect(container.querySelector("script")).toBeNull();
  });

  it("외부 링크는 새 창에서 열리더라도 원래 페이지에 접근하지 못하게 rel=noopener 를 붙인다", () => {
    const { container } = render(
      <MyMemoryDetailViewer item={item('<a href="https://example.com" target="_blank">e</a>')} />
    );

    expect(container.querySelector("a").getAttribute("rel")).toMatch(/noopener/);
  });
});
