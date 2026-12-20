import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { http } from "msw";
import { server } from "./test/msw/server";
import { ok } from "./test/msw/handlers";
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

describe("App 라우팅 (화면별 지연 로딩)", () => {
  it("메뉴와 상단은 유지한 채 해당 화면 파일을 불러와 보여준다", async () => {
    server.use(http.get("/api/schedule", () => ok([holiday])));

    render(
      <MemoryRouter initialEntries={["/schedule"]}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText("휴가", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(document.querySelector(".MainLayout .Aside")).toBeInTheDocument();
  });
});
