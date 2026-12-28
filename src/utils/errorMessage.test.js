import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import api from "../api/axios";
import { server } from "../test/msw/server";
import { fail } from "../test/msw/handlers";
import { errorMessage } from "./errorMessage";

const failWith = async (respond) => {
  server.use(http.get("/api/x", respond));
  return api.get("/x").catch((err) => err);
};

describe("errorMessage", () => {
  it("서버가 알려준 이유를 우선한다", async () => {
    const err = await failWith(() => fail(400, "테스트 계정은 사진을 3장까지 올릴 수 있습니다."));
    expect(errorMessage(err, "실패")).toBe("테스트 계정은 사진을 3장까지 올릴 수 있습니다.");
  });

  it("서버가 답하지 않았거나 이유가 없으면 영어 오류 대신 준비한 문구를 쓴다", async () => {
    expect(errorMessage(await failWith(() => HttpResponse.error()), "실패")).toBe("실패");
    expect(errorMessage(await failWith(() => HttpResponse.html("x", { status: 502 })), "실패")).toBe("실패");
    expect(errorMessage(undefined, "실패")).toBe("실패");
  });

  it("화면 코드가 직접 만든 오류는 그 문구를 쓴다", () => {
    expect(errorMessage(new Error("이미지 업로드에 실패했습니다."), "실패")).toBe("이미지 업로드에 실패했습니다.");
  });

  it("401 은 axios 가 따로 안내하므로 준비한 문구를 쓴다", () => {
    const err = { isAxiosError: true, response: { status: 401, data: { message: "로그인이 필요합니다." } } };
    expect(errorMessage(err, "저장 실패")).toBe("저장 실패");
  });
});
