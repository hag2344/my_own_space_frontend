import { Navigate, useLocation } from "react-router-dom";
import { PATHS } from "../config/paths";

/** 예전 주소를 /me 아래의 같은 주소로 넘긴다. 검색어와 페이지 번호도 유지한다. */
const LegacyRedirect = () => {
  const { pathname, search, hash } = useLocation();

  return <Navigate to={{ pathname: `${PATHS.me}${pathname}`, search, hash }} replace />;
};

export default LegacyRedirect;
