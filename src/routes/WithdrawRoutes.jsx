import { lazy } from "react";
import { Route } from "react-router-dom";

const Withdraw = lazy(() => import("../pages/Withdraw/Withdraw"));

export const WithdrawRoutes = <Route path="/withdraw" element={<Withdraw />} />;
