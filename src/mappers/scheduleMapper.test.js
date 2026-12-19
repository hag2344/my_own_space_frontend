import { describe, expect, it } from "vitest";
import {
  mapApiToCalendarEvent,
  mapCalendarEventToApi,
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

    it("하루종일 일정은 고른 종료일을 그대로 보낸다 (API 종료일은 포함)", () => {
      const api = mapFormToApi({
        title: "휴가",
        startDate: "2026-12-16",
        endDate: "2026-12-16",
        allDay: true,
      });

      expect(api.startDate).toBe("2026-12-16");
      expect(api.endDate).toBe("2026-12-16");
    });

    it("하루종일 일정의 종료일을 비우면 시작일 하루로 보낸다", () => {
      expect(
        mapFormToApi({ startDate: "2026-12-16", endDate: "", allDay: true }).endDate
      ).toBe("2026-12-16");
    });
  });

  describe("mapCalendarEventToApi (드래그/리사이즈 → 서버)", () => {
    it("하루종일 일정은 캘린더의 미포함 종료일을 포함 종료일로 바꾼다", () => {
      const api = mapCalendarEventToApi({
        startStr: "2026-12-30",
        endStr: "2027-01-01",
        allDay: true,
      });
      expect(api).toMatchObject({ startDate: "2026-12-30", endDate: "2026-12-31" });
    });

    it("캘린더에 종료일이 없으면 시작일 하루로 보낸다", () => {
      const api = mapCalendarEventToApi({ startStr: "2026-12-16", endStr: "", allDay: true });
      expect(api.endDate).toBe("2026-12-16");
    });

    it("시간 일정은 그대로 보낸다", () => {
      const api = mapCalendarEventToApi({
        startStr: "2026-12-16T09:00:00",
        endStr: "2026-12-16T10:00:00",
        allDay: false,
      });
      expect(api).toMatchObject({
        startDate: "2026-12-16T09:00:00",
        endDate: "2026-12-16T10:00:00",
      });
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

    it("종료일이 없는 하루종일 일정은 시작일을 종료일로 보여준다", () => {
      const form = mapCalendarEventToForm({ startStr: "2026-12-16", endStr: "", allDay: true });
      expect(form.endDate).toBe("2026-12-16");
    });
  });

  describe("mapApiToCalendarEvent (서버 → 캘린더)", () => {
    it("하루종일 일정은 포함 종료일에 +1일 해서 캘린더 규칙(미포함)에 맞춘다", () => {
      const ev = mapApiToCalendarEvent({
        startDate: "2026-12-31",
        endDate: "2026-12-31",
        allDay: true,
      });
      expect(ev).toMatchObject({ start: "2026-12-31", end: "2027-01-01" });
    });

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
