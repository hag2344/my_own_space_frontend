import { describe, expect, it } from "vitest";
import {
  mapApiToCalendarEvent,
  mapCalendarEventToForm,
  mapFormToApi,
} from "./scheduleMapper";

describe("scheduleMapper", () => {
  describe("mapFormToApi (폼 → 서버)", () => {
    it("시간 일정은 입력값 그대로 보낸다", () => {
      const api = mapFormToApi({
        title: "회의",
        startDate: "2026-12-16T09:00",
        endDate: "2026-12-16T10:00",
        allDay: false,
        color: "#3788d8",
        location: "",
        description: "",
      });

      expect(api.startDate).toBe("2026-12-16T09:00");
      expect(api.endDate).toBe("2026-12-16T10:00");
    });

    /**
     * 현재 동작 기록(characterization):
     * 하루종일 일정은 FullCalendar 규칙(종료일 미포함)에 맞추려고 종료일에 +1일을 해서 보낸다.
     * 그런데 백엔드는 이 값을 "포함" 종료일로 보고 23:59를 붙여 저장 → DB상 하루 더 긴 일정이 된다.
     * (홈 화면 '오늘 일정'에 어제 하루종일 일정이 보이는 원인. 개선 시 이 테스트를 새 규칙으로 바꾼다)
     */
    it("하루종일 일정은 종료일에 +1일을 해서 보낸다 (현재 동작)", () => {
      const api = mapFormToApi({
        title: "휴가",
        startDate: "2026-12-16",
        endDate: "2026-12-16",
        allDay: true,
      });

      expect(api.startDate).toBe("2026-12-16");
      expect(api.endDate).toBe("2026-12-17");
    });

    it("월말 하루종일 일정도 다음 달로 올바르게 넘어간다", () => {
      expect(
        mapFormToApi({ startDate: "2026-12-31", endDate: "2026-12-31", allDay: true }).endDate
      ).toBe("2027-01-01");
    });
  });

  describe("mapCalendarEventToForm (캘린더 → 폼)", () => {
    it("하루종일 일정은 종료일 -1일로 되돌려 원래 선택한 날짜를 보여준다", () => {
      const form = mapCalendarEventToForm({
        id: "1",
        title: "휴가",
        startStr: "2026-12-16",
        endStr: "2026-12-17",
        allDay: true,
        backgroundColor: "#f00",
        extendedProps: {},
      });

      expect(form.endDate).toBe("2026-12-16");
    });
  });

  describe("mapApiToCalendarEvent (서버 → 캘린더)", () => {
    it("종료일이 없으면 시작일로 채우고 색상과 부가정보를 매핑한다", () => {
      const ev = mapApiToCalendarEvent({
        id: 1,
        title: "t",
        startDate: "2026-12-16T09:00",
        endDate: null,
        allDay: false,
        color: "#123456",
        location: "서울",
        description: "메모",
      });

      expect(ev.end).toBe("2026-12-16T09:00");
      expect(ev.backgroundColor).toBe("#123456");
      expect(ev.extendedProps).toEqual({ location: "서울", description: "메모" });
    });
  });
});
