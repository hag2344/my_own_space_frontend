import { lazy } from "react";
import { Route } from "react-router-dom";

// 화면을 열 때 그 화면의 파일만 내려받는다
const MyMovieList = lazy(() => import("../pages/MyMovieList/MyMovieList"));

export const MyMovieListRoutes = (
  <>
    <Route path="/mymovielist" element={<MyMovieList />} />
  </>
);
