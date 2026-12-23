import { useEffect, useState } from "react";
import "./ServerWait.css";

const SHOW_AFTER = 1000; // 금방 끝나는 확인에서 안내가 깜빡이지 않게 기다리는 시간

/** 서버의 답을 기다리는 동안, 그리고 끝내 답을 받지 못했을 때 보여주는 화면 */
const ServerWait = ({ failed, onRetry }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), SHOW_AFTER);
    return () => clearTimeout(timer);
  }, []);

  if (failed) {
    return (
      <div className="ServerWait" role="alert">
        <h1>서버에 연결하지 못했어요</h1>
        <p>인터넷 연결을 확인하고 잠시 뒤에 다시 시도해 주세요.</p>
        <button type="button" onClick={onRetry}>
          다시 시도
        </button>
      </div>
    );
  }

  if (!visible) return null;

  return (
    <div className="ServerWait" role="status">
      <div className="ServerWait_spinner" />
      <h1>서버에 연결하고 있어요</h1>
      <p>서버가 쉬고 있었다면 1분 정도 걸릴 수 있어요.</p>
    </div>
  );
};

export default ServerWait;
