import { lazy } from "react";
import { Route } from "react-router-dom";
import { PATHS } from "../config/paths";

const Withdraw = lazy(() => import("../pages/Withdraw/Withdraw"));

export const WithdrawRoutes = <Route path={PATHS.withdraw} element={<Withdraw />} />;
