import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { http } from "msw";
import { server } from "../../test/msw/server";
import { ok } from "../../test/msw/handlers";
import Schedule from "./Schedule";

const holiday = {
  id: 1,
  title: "휴가",
  startDate: "2026-12-16",
  endDate: "2026-12-16",
  allDay: true,
  color: "#3788d8",
};

const next = () => document.querySelector(".fc-next-button").click();
const title = () => document.querySelector(".fc-toolbar-title").textContent;

describe("Schedule 달력", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-20T10:00:00+09:00") });
  });
  afterEach(() => vi.useRealTimers());

  it("화면에 보이는 기간만 조회하고, 달을 넘기면 새 기간을 조회한다", async () => {
    const ranges = [];
    server.use(
      http.get("/api/schedule", ({ request }) => {
        const q = new URL(request.url).searchParams;
        ranges.push([q.get("from"), q.get("to")]);
        return ok([holiday]);
      })
    );

    render(<Schedule />);

    expect(await screen.findByText("휴가")).toBeInTheDocument();
    // 2026년 12월 달력: 11/29(일) ~ 1/9(토)
    expect(ranges).toEqual([["2026-11-29", "2027-01-09"]]);

    next();

    await waitFor(() => expect(ranges).toHaveLength(2));
    expect(ranges[1]).toEqual(["2026-12-27", "2027-02-06"]);
  });

  it("이전 달의 늦은 응답이 현재 달 일정을 덮어쓰지 않는다", async () => {
    let releaseFirst;
    const firstHeld = new Promise((resolve) => (releaseFirst = resolve));
    let firstSent = false;
    server.use(
      http.get("/api/schedule", async ({ request }) => {
        const from = new URL(request.url).searchParams.get("from");
        if (from === "2026-12-27") {
          return ok([{ ...holiday, id: 2, title: "1월 일정", startDate: "2027-01-05", endDate: "2027-01-05" }]);
        }
        await firstHeld;
        firstSent = true;
        return ok([{ ...holiday, title: "늦은 응답", startDate: "2027-01-06", endDate: "2027-01-06" }]);
      })
    );

    render(<Schedule />);
    next();
    expect(await screen.findByText("1월 일정")).toBeInTheDocument();
    expect(title()).toContain("2027");

    releaseFirst();
    await waitFor(() => expect(firstSent).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.getByText("1월 일정")).toBeInTheDocument();
    expect(screen.queryByText("늦은 응답")).not.toBeInTheDocument();
  });
});
