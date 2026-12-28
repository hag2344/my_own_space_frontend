import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SearchBar from "./SearchBar";

it("검색 그림은 어느 주소에서 열어도 나온다 (사이트 맨 위 기준 주소)", () => {
  render(<SearchBar value="" onChange={() => {}} />);

  expect(screen.getByAltText("search")).toHaveAttribute("src", "/icon-search.svg");
});
