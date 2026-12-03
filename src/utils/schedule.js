export const weekDays = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

export const dayOptions = [...weekDays, "Every Day"];

export const timeSlots = [
  { label: "Morning", time: "8:00 AM - 12:00 PM" },
  { label: "Noon", time: "12:00 PM - 3:00 PM" },
  { label: "Afternoon", time: "3:00 PM - 6:00 PM" },
  { label: "Evening", time: "6:00 PM - 9:00 PM" },
  { label: "Night", time: "9:00 PM - 12:00 AM" },
  { label: "All Day", time: "24 Hours (Day & Night)" },
];

export const slotValue = (slot) => `${slot.label} (${slot.time})`;

export const knownSlotValues = timeSlots.map(slotValue);

export const parseDays = (value) => {
  if (!value) return [];
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (items.includes("Every Day")) return ["Every Day"];
  return items.filter((item) => weekDays.includes(item));
};

export const parseTimes = (value) => {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const timePeriodLabel = (value) => value.split(" (")[0];

export const getDayNameFromDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return "";
  const date = new Date(year, month - 1, day);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
};

export const isDateAvailable = (availableOn, dateString) => {
  const days = parseDays(availableOn);
  if (days.length === 0 || days.includes("Every Day")) return true;
  return days.includes(getDayNameFromDate(dateString));
};

export const todayInputValue = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60 * 1000)
    .toISOString()
    .split("T")[0];
};
