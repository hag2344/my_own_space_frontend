import { addDays, toDateOnly } from "../utils/dateFormat";

/**
 * 하루종일 일정의 종료일 규칙
 *  - 서버/폼: 포함   (12/16 하루 = 12/16 ~ 12/16)
 *  - FullCalendar: 미포함 (12/16 하루 = 12/16 ~ 12/17)
 * 변환은 이 파일에서만 한다.
 */
const toCalendarEnd = (inclusiveEnd) => addDays(toDateOnly(inclusiveEnd), 1);

// FullCalendar 는 하루짜리 일정의 종료일을 비워 두기도 한다 → 시작일 하루로 본다
const toInclusiveEnd = ({ startStr, endStr, allDay }) => {
  if (!endStr) return startStr;
  return allDay ? addDays(toDateOnly(endStr), -1) : endStr;
};

/**
 * FullCalendar 에 보이는 기간(끝 미포함) → 조회 기간(양 끝 포함)
 */
export const mapCalendarRangeToApi = ({ startStr, endStr }) => ({
  from: toDateOnly(startStr),
  to: addDays(toDateOnly(endStr), -1),
});

/**
 * 서버 → FullCalendar Event 변환
 *  - 서버: startDate / endDate / allDay / color / location / description
 *  - 캘린더: start / end / allDay / backgroundColor / extendedProps
 */
export const mapApiToCalendarEvent = (apiEvent) => {
  const { startDate, allDay } = apiEvent;
  const endDate = apiEvent.endDate || startDate;

  return {
    id: apiEvent.id,
    title: apiEvent.title,
    start: allDay ? toDateOnly(startDate) : startDate, // "2025-02-12" or "2025-02-12T14:30"
    end: allDay ? toCalendarEnd(endDate) : endDate,
    allDay,
    backgroundColor: apiEvent.color,
    borderColor: apiEvent.color,
    extendedProps: {
      location: apiEvent.location,
      description: apiEvent.description,
    },
  };
};

/**
 * FullCalendar Event → 서버로 보낼 DTO 변환
 */
export const mapCalendarEventToApi = (calendarEvent) => {
  return {
    title: calendarEvent.title,
    startDate: calendarEvent.startStr,
    endDate: toInclusiveEnd(calendarEvent),
    allDay: calendarEvent.allDay,
    color: calendarEvent.backgroundColor,
    location: calendarEvent.extendedProps?.location || "",
    description: calendarEvent.extendedProps?.description || "",
  };
};

/**
 * 새 일정 등록, 수정 Form → 서버로 보낼 DTO 변환
 */
export const mapFormToApi = (form) => {
  return {
    title: form.title,
    startDate: form.startDate,
    endDate: form.endDate || form.startDate,
    allDay: form.allDay,
    color: form.color,
    location: form.location,
    description: form.description,
  };
};

/**
 * FullCalendar Event → Form으로 보낼 DTO 변환
 */
export const mapCalendarEventToForm = (calendarEvent) => {
  return {
    id: calendarEvent.id,
    title: calendarEvent.title,
    startDate: calendarEvent.startStr,
    endDate: toInclusiveEnd(calendarEvent),
    allDay: calendarEvent.allDay,
    color: calendarEvent.backgroundColor,
    location: calendarEvent.extendedProps?.location || "",
    description: calendarEvent.extendedProps?.description || "",
  };
};
