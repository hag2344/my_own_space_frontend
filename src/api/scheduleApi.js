import api from "./axios";

export const scheduleApi = {
  /** from ~ to (양 끝 날짜 포함, "YYYY-MM-DD") 와 겹치는 일정 조회 */
  select({ from, to }) {
    return api.get("/schedule", { params: { from, to } });
  },
  create(data) {
    return api.post("/schedule", data);
  },
  update(id, data) {
    return api.put(`/schedule/${id}`, data);
  },
  delete(id) {
    return api.delete(`/schedule/${id}`);
  },
};
