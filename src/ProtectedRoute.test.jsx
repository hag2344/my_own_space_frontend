import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http } from "msw";
import { server } from "./test/msw/server";
import { fail, ok } from "./test/msw/handlers";
import ProtectedRoute from "./ProtectedRoute";

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div>로그인 화면</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/diary" element={<div>일기 화면</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe("ProtectedRoute", () => {
  it("로그인 확인(/auth/check)이 성공하면 보호된 화면을 보여준다", async () => {
    server.use(http.get("/api/auth/check", () => ok()));

    renderAt("/diary");

    expect(await screen.findByText("일기 화면")).toBeInTheDocument();
  });

  it("로그인 확인이 401이면 로그인 화면으로 보낸다", async () => {
    server.use(http.get("/api/auth/check", () => fail(401, "invalid or expired access token")));

    renderAt("/diary");

    expect(await screen.findByText("로그인 화면")).toBeInTheDocument();
    expect(screen.queryByText("일기 화면")).not.toBeInTheDocument();
  });
});
