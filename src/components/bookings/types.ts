export type DayName =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export const DAYS_OF_WEEK: DayName[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const SHORT_DAY_NAMES: Record<DayName, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

export interface DaySchedule {
  enabled: boolean;
  slots: TimeSlot[];
}

export type WeeklySchedule = Record<DayName, DaySchedule>;

export interface UnavailableRange {
  id: string;
  monthLabel: string;
  dayRangeLabel: string;
  title: string;
  subtitle: string;
  startDay: number;
  endDay: number;
  monthIndex: number;
  year: number;
}

export interface BookingRules {
  breakMinutes: string;
  noticeBefore: string;
  bookUpTo: string;
}

export interface CallRequestItem {
  id: string;
  name: string;
  firstName: string;
  initial: string;
  handle: string;
  fanSince: string;
  historyLabel: string;
  callType: "Video" | "Voice";
  durationLabel: string;
  priceLabel: string;
  dateTimeLabel: string;
  dateTimeWithTz: string;
  shortDateTime: string;
  respondInLabel: string;
  overlapNotice?: string;
  message: string;
  dayShort: string;
  dayNum: string;
  timeRange: string;
}

export interface UpcomingCallItem {
  id: string;
  name: string;
  initial: string;
  dayShort: string;
  dayNum: string;
  isToday?: boolean;
  callType: "Video" | "Voice";
  timeRange: string;
  durationLabel: string;
  priceLabel: string;
}

export type LiveCallPhase = "scheduled" | "join-window" | "live";

export const RECOMMENDED_BOOKING_RULES: BookingRules = {
  breakMinutes: "15 min",
  noticeBefore: "24 hours",
  bookUpTo: "30 days ahead",
};

export const INITIAL_WEEKLY_SCHEDULE: WeeklySchedule = {
  Monday: {
    enabled: true,
    slots: [
      { id: "mon-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "mon-2", start: "3:00 PM", end: "6:00 PM" },
    ],
  },
  Tuesday: {
    enabled: true,
    slots: [
      { id: "tue-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "tue-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Wednesday: {
    enabled: true,
    slots: [{ id: "wed-1", start: "10:00 AM", end: "6:00 PM" }],
  },
  Thursday: {
    enabled: true,
    slots: [
      { id: "thu-1", start: "11:00 AM", end: "1:00 PM" },
      { id: "thu-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Friday: {
    enabled: true,
    slots: [{ id: "fri-1", start: "10:00 AM", end: "4:00 PM" }],
  },
  Saturday: {
    enabled: true,
    slots: [{ id: "sat-1", start: "11:00 AM", end: "2:00 PM" }],
  },
  Sunday: {
    enabled: false,
    slots: [],
  },
};

export const INITIAL_UNAVAILABLE_RANGES: UnavailableRange[] = [
  {
    id: "unavail-1",
    monthLabel: "OCT",
    dayRangeLabel: "15–18",
    title: "Travelling",
    subtitle: "Unavailable all day",
    startDay: 15,
    endDay: 18,
    monthIndex: 9,
    year: 2026,
  },
];

export const INITIAL_CALL_REQUESTS: CallRequestItem[] = [
  {
    id: "req-1",
    name: "Priya Sharma",
    firstName: "Priya",
    initial: "P",
    handle: "@priya.wellness",
    fanSince: "Fan since Aug 2026",
    historyLabel: "First-time booking",
    callType: "Video",
    durationLabel: "30 min",
    priceLabel: "₹1,500",
    dateTimeLabel: "Thu, Oct 8 · 4:00 – 4:30 PM",
    dateTimeWithTz: "Thu, Oct 8 · 4:00 – 4:30 PM IST",
    shortDateTime: "Thu, Oct 8 · 4:00 PM",
    respondInLabel: "Respond in 22h",
    overlapNotice:
      "1 other request for this time · the first one you accept gets the slot",
    message:
      "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
    dayShort: "THU",
    dayNum: "8",
    timeRange: "4:00 – 4:30 PM",
  },
  {
    id: "req-2",
    name: "Rohan Mehta",
    firstName: "Rohan",
    initial: "R",
    handle: "@rohan.lifts",
    fanSince: "Fan since May 2026",
    historyLabel: "Booked 2 calls before",
    callType: "Voice",
    durationLabel: "15 min",
    priceLabel: "₹800",
    dateTimeLabel: "Fri, Oct 9 · 11:00 – 11:15 AM",
    dateTimeWithTz: "Fri, Oct 9 · 11:00 – 11:15 AM IST",
    shortDateTime: "Fri, Oct 9 · 11:00 AM",
    respondInLabel: "Respond in 40h",
    message: "Quick fitness Q&A, following up on your last reel.",
    dayShort: "FRI",
    dayNum: "9",
    timeRange: "11:00 – 11:15 AM",
  },
];

export const INITIAL_UPCOMING_CALLS: UpcomingCallItem[] = [
  {
    id: "up-1",
    name: "Kabir Singh",
    initial: "K",
    dayShort: "TODAY",
    dayNum: "5",
    isToday: true,
    callType: "Video",
    timeRange: "4:00 – 4:30 PM",
    durationLabel: "30 min",
    priceLabel: "₹1,500",
  },
  {
    id: "up-2",
    name: "Ananya Rao",
    initial: "A",
    dayShort: "WED",
    dayNum: "7",
    callType: "Voice",
    timeRange: "6:00 – 6:15 PM",
    durationLabel: "15 min",
    priceLabel: "₹800",
  },
  {
    id: "up-3",
    name: "Meera Iyer",
    initial: "M",
    dayShort: "SAT",
    dayNum: "10",
    callType: "Video",
    timeRange: "12:00 – 12:30 PM",
    durationLabel: "30 min",
    priceLabel: "₹1,500",
  },
];

export const TIME_OPTIONS: string[] = [
  "8:00 AM",
  "8:30 AM",
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
];

export function timeToMinutes(label: string): number {
  const [time, meridiem] = label.split(" ");
  const [hStr, mStr] = time.split(":");
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (meridiem === "PM" && h !== 12) h += 12;
  if (meridiem === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

export function formatSlotRange(slot: TimeSlot): string {
  const [startTime, startMeridiem] = slot.start.split(" ");
  const [, endMeridiem] = slot.end.split(" ");
  if (startMeridiem === "PM" && endMeridiem === "PM") {
    return `${startTime} – ${slot.end}`;
  }
  return `${slot.start} – ${slot.end}`;
}

export function serializeSlots(slots: TimeSlot[]): string {
  return slots.map((s) => `${s.start}-${s.end}`).join("|");
}
