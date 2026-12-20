const KEY = "chunkReloadedAt";
const COOLDOWN_MS = 10_000;

/**
 * /assets 는 장기 캐시라 "파일 없음(404)" 응답도 브라우저에 저장된다.
 * 이전 버전으로 되돌려 파일이 다시 생겨도 저장된 404 를 계속 쓰지 않도록, 실패한 파일을 새로 받아 둔다.
 */
const refreshCachedFile = async (message = "") => {
  const url = message.match(/(https?:\/\/|\/assets\/)\S+/)?.[0];
  if (!url) return;
  try {
    await fetch(url, { cache: "reload", signal: AbortSignal.timeout(3000) });
  } catch {
    // 실패해도 새로고침은 진행
  }
};

/**
 * 새 버전이 배포되면 예전 화면 파일(해시가 다른 JS)은 사라진다.
 * 그때 열려 있던 탭에서 다른 화면으로 이동하면 파일을 못 받으므로, 새로고침해서 새 버전을 받는다.
 * 새로고침 직후에 또 실패하면(네트워크 문제 등) 반복하지 않는다.
 */
export const handleChunkError = async (
  event,
  { reload = () => window.location.reload(), now = Date.now() } = {}
) => {
  const last = Number(sessionStorage.getItem(KEY)) || 0;
  if (now - last < COOLDOWN_MS) return;

  sessionStorage.setItem(KEY, String(now));
  event.preventDefault();
  await refreshCachedFile(event.payload?.message);
  reload();
};

export const reloadOnStaleChunk = () =>
  window.addEventListener("vite:preloadError", (event) => handleChunkError(event));
