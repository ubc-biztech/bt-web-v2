import {
  attendeeNotifications,
  partnerNotifications,
} from "../data/notifications";
import { useIsPartner } from "./partner";
import { useSaveStored, useStored } from "./storage";

const READ_KEY = "notifications-read";
const initiallyRead = ["room-change", "partner-reschedule", "welcome"];

export function useNotifications() {
  const isPartner = useIsPartner();
  const { data: readIds } = useStored<string[]>(READ_KEY, initiallyRead);

  if (isPartner === undefined || !readIds) return undefined;

  return (isPartner ? partnerNotifications : attendeeNotifications).map(
    (notification) => ({
      ...notification,
      read: readIds.includes(notification.id),
    }),
  );
}

export function useMarkAsRead() {
  const { data: readIds = [] } = useStored<string[]>(READ_KEY, initiallyRead);
  const { mutate: saveReadIds } = useSaveStored<string[]>(READ_KEY);

  return (ids: string[]) =>
    saveReadIds(Array.from(new Set([...readIds, ...ids])));
}
