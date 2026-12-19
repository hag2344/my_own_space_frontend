import DOMPurify from "dompurify";

// 링크에는 항상 rel="noopener noreferrer" 를 붙인다 (새 창이 원래 페이지를 조작하지 못하게)
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.hasAttribute("href")) {
    node.setAttribute("rel", "noopener noreferrer nofollow");
  }
});

/**
 * 화면에 넣기 전 HTML 정화 (XSS 이중 방어).
 * 서버에서도 저장 시 정화하지만, 화면에서도 한 번 더 걸러낸다.
 */
export const sanitizeHtml = (html) =>
  DOMPurify.sanitize(html ?? "", {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select"],
    FORBID_ATTR: ["style"],
  });
