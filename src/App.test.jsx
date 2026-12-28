import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { http } from "msw";
import { server } from "./test/msw/server";
import { fail, ok } from "./test/msw/handlers";
import { getToday } from "./utils/dateFormat";
import App from "./App";

const today = getToday();
const holiday = {
  id: 1,
  title: "휴가",
  startDate: today,
  endDate: today,
  allDay: true,
};

const Address = () => {
  const { pathname, search, hash } = useLocation();
  return <output data-testid="address">{pathname + search + hash}</output>;
};

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Address />
    </MemoryRouter>
  );

const address = () => screen.getByTestId("address").textContent;

describe("App 라우팅 (화면별 지연 로딩)", () => {
  it("메뉴와 상단은 유지한 채 해당 화면 파일을 불러와 보여준다", async () => {
    server.use(http.get("/api/schedule", () => ok([holiday])));

    open("/me/schedule");

    expect(await screen.findByText("휴가", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(document.querySelector(".MainLayout .Aside")).toBeInTheDocument();
  });

  it("메뉴는 모두 /me 아래 주소로 연결된다", async () => {
    server.use(http.get("/api/schedule", () => ok([])));

    open("/me/schedule");

    const links = await screen.findAllByRole("link");
    const addresses = links.map((a) => a.getAttribute("href")).filter(Boolean);
    expect(new Set(addresses)).toEqual(
      new Set([
        "/me",
        "/me/schedule",
        "/me/diary",
        "/me/mymemory",
        "/me/bookreport",
        "/me/withdraw",
      ])
    );
  });

  it("화면 제목은 옮긴 주소에서도 그대로 나온다", async () => {
    server.use(http.get("/api/schedule", () => ok([])));

    open("/me/schedule");

    expect(await screen.findByRole("heading", { name: "일정 관리" })).toBeInTheDocument();
  });
});

describe("예전 주소", () => {
  // 화면이 아니라 주소만 확인하므로 데이터 요청은 모두 실패로 둔다
  const noData = () =>
    server.use(...["home", "schedule", "diary", "mymemory", "bookreport"].flatMap((name) => [
      http.get(`/api/${name}`, () => fail(500)),
      http.get(`/api/${name}/*`, () => fail(500)),
    ]));

  it.each([
    ["/", "/me"],
    ["/schedule", "/me/schedule"],
    ["/diary", "/me/diary"],
    ["/diary/new", "/me/diary/new"],
    ["/mymemory/new", "/me/mymemory/new"],
    ["/bookreport/new", "/me/bookreport/new"],
    ["/withdraw", "/me/withdraw"],
    ["/diary?page=2&keyword=%EB%B9%84#top", "/me/diary?page=2&keyword=%EB%B9%84#top"],
  ])("%s 는 %s 로 넘어간다", async (from, to) => {
    noData();

    open(from);

    await waitFor(() => expect(address()).toBe(to));
    expect(await screen.findByRole("complementary")).toBeInTheDocument();
    expect(screen.queryByText("잘못된 경로입니다.")).not.toBeInTheDocument();
  });

  it("로그인하지 않았으면 예전 주소로 와도 로그인 화면으로 간다", async () => {
    server.use(
      http.get("/api/auth/check", () => fail(401)),
      http.get("/api/auth/refresh", () => fail(401))
    );

    open("/diary");

    await waitFor(() => expect(address()).toBe("/login"));
  });

  it("비슷하지만 없는 주소는 넘기지 않는다", async () => {
    open("/diaryx");

    expect(await screen.findByText("잘못된 경로입니다.")).toBeInTheDocument();
    expect(address()).toBe("/diaryx");
  });
});
