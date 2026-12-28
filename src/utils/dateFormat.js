/* 날짜 포맷 변환 유틸 */
export const toDateOnly = (str) => str?.split("T")[0] || "";

/* "YYYY-MM-DD" 에 일수를 더한다 (UTC 로 계산해 실행 환경의 시간대에 영향받지 않음) */
export const addDays = (dateStr, days) => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const toDateTime = (date, time = "08:00") => `${date}T${time}`;

/* 일정: 하루종일 toggle 처리 */
export const toggleAllDay = (form, checked) => {
  const startOnly = toDateOnly(form.startDate);
  const endOnly = toDateOnly(form.endDate) || startOnly;

  if (checked) {
    // allDay 활성화 → 날짜만 남기기
    return {
      ...form,
      allDay: true,
      startDate: startOnly,
      endDate: endOnly,
    };
  }

  // allDay 비활성화 → 08:00 / 09:00 붙이기
  return {
    ...form,
    allDay: false,
    startDate: startOnly ? toDateTime(startOnly, "08:00") : "",
    endDate: endOnly ? toDateTime(endOnly, "09:00") : "",
  };
};

/* 시작 날짜가 종료 날짜보다 느릴 경우 종료 날짜 및 시간에 맞게 조정 */
const isAfter = (start, end) => {
  return new Date(start) >= new Date(end);
};

const toLocalDateTime = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    ":" +
    pad(date.getMinutes())
  );
};

export const adjustDateRange = (name, start, end, allDay) => {
  if (!start || !end) return { newStart: start, newEnd: end };
  // 날짜가 아예 역전되면 (start > end) → end = start 로 맞춘다.
  if (isAfter(start, end) && allDay) {
    let objDate = {};
    if (name === "startDate") {
      objDate = { newStart: start, newEnd: start };
    } else {
      objDate = { newStart: end, newEnd: end };
    }
    return objDate;
  }

  // 날짜가 같고 시간이 역전되면 (startTime > endTime) → endTime = startTime 또는 startTime = endTime 보정
  if (isAfter(start, end) && !allDay) {
    if (name === "startDate") {
      const startDateObj = new Date(start);
      startDateObj.setHours(startDateObj.getHours() + 1);
      end = toLocalDateTime(startDateObj);
      console.log("startDate" + start, end);
    } else {
      const endDateObj = new Date(end);
      endDateObj.setHours(endDateObj.getHours() - 1);
      start = toLocalDateTime(endDateObj);
    }
  }

  return { newStart: start, newEnd: end };
};

/* 오늘 날짜 포맷 함수 만들기 */
export const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatKoreanDate = (dateStr) => {
  const date = new Date(dateStr);

  const parts = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).formatToParts(date);

  const get = (type) => parts.find((p) => p.type === type)?.value;

  return `${get("year")}년 ${get("month")}월 ${get("day")}일 ${get("weekday")}`;
};

export const formatKoreanTime = (timeStr) => {
  const [hour, minute] = timeStr.split(":");

  return `${String(hour).padStart(2, "0")}시 ${String(minute).padStart(
    2,
    "0"
  )}분`;
};

export const formatKoreanDateTimeShort = (dateStr) => {
  if (!dateStr) return "";

  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hour = pad(d.getHours());
  const minute = pad(d.getMinutes());

  return `${year}.${month}.${day}. ${hour}:${minute}`;
};

export const formatKoreanDateShort = (dateStr) => {
  if (!dateStr) return "";

  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());

  return `${year}.${month}.${day}.`;
};

/** 테스트 계정이 지워지는 시각: "12월 29일 11:30" */
export const formatDemoExpiry = (iso) => {
  const d = new Date(iso);
  const time = [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${time}`;
};
