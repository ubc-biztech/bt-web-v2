export interface Notification {
  id: string;
  type: "tour" | "chat" | "update";
  title: string;
  description: string;
  sent: string;
  page: string;
}

const welcome: Notification = {
  id: "welcome",
  type: "update",
  title: "Welcome to BluePrint",
  description: "Your pass is active.",
  sent: "Jan 8",
  page: "pass",
};

export const attendeeNotifications: Notification[] = [
  {
    id: "chat-reply",
    type: "chat",
    title: "A partner answered your request",
    description: "Open your coffee chats to see their reply.",
    sent: "2m ago",
    page: "chats",
  },
  {
    id: "round-one",
    type: "tour",
    title: "Round 1 closes soon",
    description: "Rank your top 3 office tours before it closes.",
    sent: "1h ago",
    page: "tours",
  },
  {
    id: "room-change",
    type: "update",
    title: "Room change: Workshop A",
    description: "Check your schedule for the new room.",
    sent: "Yesterday",
    page: "schedule",
  },
  welcome,
];

export const partnerNotifications: Notification[] = [
  {
    id: "partner-requests",
    type: "chat",
    title: "New chat requests",
    description: "Students are waiting for your answer.",
    sent: "2m ago",
    page: "chats",
  },
  {
    id: "partner-reschedule",
    type: "chat",
    title: "A student asked for a new time",
    description: "Accept it or keep the current one.",
    sent: "Yesterday",
    page: "chats",
  },
  welcome,
];
