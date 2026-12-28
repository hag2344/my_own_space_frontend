import { expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import MyMemoryEditor from "./MyMemoryEditor";

// Toast UI 에디터는 실제 브라우저가 필요해서, 받은 본문을 그대로 돌려주는 것으로 대신한다
vi.mock("@toast-ui/react-editor", async () => {
  const { useImperativeHandle } = await import("react");
  return {
    Editor: ({ ref, initialValue }) => {
      useImperativeHandle(ref, () => ({ getInstance: () => ({ getHTML: () => initialValue }) }));
      return null;
    },
  };
});

const submit = async (html) => {
  const onSubmit = vi.fn();
  render(
    <MemoryRouter>
      <MyMemoryEditor initialTitle="제목" initialContent={html} onSubmit={onSubmit} />
    </MemoryRouter>
  );
  await userEvent.click(screen.getByRole("button", { name: "수정" }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  return onSubmit.mock.calls[0][0].imagePaths;
};

it("고쳐서 저장할 때 본문에 남아 있는 저장소 사진과 예시 그림의 경로를 함께 보낸다", async () => {
  const paths = await submit(
    '<img src="/samples/sea.svg"><img src="https://x.supabase.co/storage/v1/object/sign/b/mymemory/a.png?token=t">' +
      '<img src="https://other.example/b.png">'
  );
  expect(paths).toEqual(["/samples/sea.svg", "mymemory/a.png"]);
});

it("본문에서 지운 예시 그림은 보내지 않는다", async () => {
  expect(await submit("<p>글만 남음</p>")).toEqual([]);
});
