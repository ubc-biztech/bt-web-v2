import { stampScans } from "../data/stamps";
import { getCollectedStamps } from "../stamps";
import { useChatRequests } from "./chats";
import { useNow } from "./preview";
import { useSaveStored, useStored } from "./storage";

const BOOTHS_KEY = "booth-visits";

export const useBoothVisits = () => useStored<string[]>(BOOTHS_KEY, []);

export const useSaveBoothVisits = () => useSaveStored<string[]>(BOOTHS_KEY);

export function useCollectedStamps() {
  const { data: requests } = useChatRequests();
  const { data: boothVisits } = useBoothVisits();
  const { data: now } = useNow();

  return (
    requests &&
    boothVisits &&
    now &&
    getCollectedStamps({
      scans: stampScans,
      metPartner: requests.some(({ status }) => status === "met"),
      boothCount: boothVisits.length,
      now,
    })
  );
}
