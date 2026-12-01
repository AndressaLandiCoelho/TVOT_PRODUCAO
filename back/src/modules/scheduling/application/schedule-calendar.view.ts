// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os modelos de apresentacao de schedule calendar view.
export interface ScheduleCalendarPublicationView {
  id: number;
  position: number;
  title: string;
  content: string | null;
  type: string;
  status: string;
  display: {
    seconds: number;
    naturalSeconds: number | null;
  };
  mediaUrl: string | null;
  linkUrl: string | null;
}

export interface ScheduleCalendarEntryView {
  id: number;
  title: string | null;
  startMinute: number;
  endMinute: number;
  startTime: string;
  endTime: string;
  publication: ScheduleCalendarPublicationView | null;
}

export interface ScheduleCalendarView {
  date: string;
  programId: number;
  programName: string;
  entries: ScheduleCalendarEntryView[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
