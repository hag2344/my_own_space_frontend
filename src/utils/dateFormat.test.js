import { describe, expect, it } from "vitest";
import {
  adjustDateRange,
  formatKoreanDateShort,
  formatKoreanTime,
  toggleAllDay,
} from "./dateFormat";

describe("dateFormat", () => {
  describe("toggleAllDay", () => {
    it("하루종일을 켜면 시간을 떼고 날짜만 남긴다", () => {
      const next = toggleAllDay(
        { startDate: "2026-12-16T09:00", endDate: "2026-12-17T10:00" },
        true
      );
      expect(next).toMatchObject({ allDay: true, startDate: "2026-12-16", endDate: "2026-12-17" });
    });

    it("하루종일을 끄면 기본 시간 08:00 / 09:00을 붙인다", () => {
      const next = toggleAllDay({ startDate: "2026-12-16", endDate: "2026-12-16" }, false);
      expect(next).toMatchObject({
        allDay: false,
        startDate: "2026-12-16T08:00",
        endDate: "2026-12-16T09:00",
      });
    });
  });

  describe("adjustDateRange", () => {
    it("시간 일정에서 시작을 종료보다 늦게 바꾸면 종료를 시작+1시간으로 맞춘다", () => {
      const { newStart, newEnd } = adjustDateRange(
        "startDate",
        "2026-12-16T11:00",
        "2026-12-16T10:00",
        false
      );
      expect(newStart).toBe("2026-12-16T11:00");
      expect(newEnd).toBe("2026-12-16T12:00");
    });

    it("하루종일 일정에서 날짜가 역전되면 종료를 시작과 같게 맞춘다", () => {
      const { newStart, newEnd } = adjustDateRange("startDate", "2026-12-20", "2026-12-16", true);
      expect(newStart).toBe("2026-12-20");
      expect(newEnd).toBe("2026-12-20");
    });

    it("정상 범위면 그대로 둔다", () => {
      expect(adjustDateRange("endDate", "2026-12-16T09:00", "2026-12-16T10:00", false)).toEqual({
        newStart: "2026-12-16T09:00",
        newEnd: "2026-12-16T10:00",
      });
    });
  });

  describe("표시용 포맷", () => {
    it("시각을 'HH시 mm분'으로 표시한다", () => {
      expect(formatKoreanTime("07:05")).toBe("07시 05분");
    });

    it("잘못된 날짜는 빈 문자열로 표시한다", () => {
      expect(formatKoreanDateShort("not-a-date")).toBe("");
      expect(formatKoreanDateShort("2026-12-16T09:00:00")).toBe("2026.12.16.");
    });
  });
});
