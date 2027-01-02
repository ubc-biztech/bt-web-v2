import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchBackend } from "@/lib/db";
import { updateRegistrationStatuses } from "@/lib/registrationQuery";
import {
  sortRegistrationsForCheckIn,
  type EventRegistration,
} from "@/lib/eventRegistrations";
import { getEvent } from "@/queries/events";
import type { DBRegistrationStatus } from "@/types";
import type { Registration } from "@/types/types";

const queryKey = (profileID: string) => ["adminRegistrations", profileID];

async function getProfileRegistrations(
  profileID: string,
): Promise<EventRegistration[]> {
  const { email } = await fetchBackend({
    endpoint: `/members/email/${encodeURIComponent(profileID)}`,
    method: "GET",
  });
  const { data } = await fetchBackend({
    endpoint: `/registrations/admin?email=${encodeURIComponent(email)}`,
    method: "GET",
  });
  const rows = await Promise.all(
    (data as Registration[]).map(async (registration) => {
      const [eventID, year] = registration["eventID;year"].split(";");
      // One deleted event must not hide the person's other registrations.
      const event = await getEvent(eventID, year).catch((error) => {
        if (error?.status === 404) return null;
        throw error;
      });
      return { registration, event, eventID, year: Number(year) };
    }),
  );
  return sortRegistrationsForCheckIn(rows, Date.now());
}

/** An attendee's registrations with their events, for execs only. */
export function useProfileRegistrations(profileID: string) {
  return useQuery({
    queryKey: queryKey(profileID),
    queryFn: () => getProfileRegistrations(profileID),
    // Other execs may be checking the same person in.
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Changes one registration in the cache, leaving concurrent edits in place. */
function useUpdateCachedRegistration(profileID: string) {
  const queryClient = useQueryClient();
  return {
    // A read already in flight could overwrite the change with older data.
    cancelReads: () =>
      queryClient.cancelQueries({ queryKey: queryKey(profileID) }),
    update: (
      eventKey: string,
      change: (registration: Registration) => Partial<Registration>,
    ) =>
      queryClient.setQueryData<EventRegistration[]>(
        queryKey(profileID),
        (rows) =>
          rows?.map((row) =>
            row.registration["eventID;year"] === eventKey
              ? {
                  ...row,
                  registration: {
                    ...row.registration,
                    ...change(row.registration),
                  },
                }
              : row,
          ),
      ),
  };
}

export function useSetSubCheckIn(profileID: string, row: EventRegistration) {
  const cache = useUpdateCachedRegistration(profileID);
  return useMutation({
    mutationFn: (input: { subCheckInId: string; checkedIn: boolean }) =>
      fetchBackend({
        endpoint: "/registrations/admin/sub-checkin",
        method: "PUT",
        data: {
          email: row.registration.id,
          eventID: row.eventID,
          year: row.year,
          ...input,
        },
      }),
    onMutate: cache.cancelReads,
    onSuccess: async (_response, { subCheckInId, checkedIn }) => {
      await cache.cancelReads();
      cache.update(row.registration["eventID;year"], ({ subCheckIns = [] }) => {
        const others = subCheckIns.filter((id) => id !== subCheckInId);
        return { subCheckIns: checkedIn ? [...others, subCheckInId] : others };
      });
    },
  });
}

export function useSetRegistrationStatus(
  profileID: string,
  row: EventRegistration,
) {
  const cache = useUpdateCachedRegistration(profileID);
  return useMutation({
    mutationFn: async (registrationStatus: DBRegistrationStatus) => {
      const { id: email, fname } = row.registration;
      const { confirmed } = await updateRegistrationStatuses(fetchBackend, {
        eventID: row.eventID,
        eventYear: row.year,
        updates: [{ email, fname, registrationStatus }],
      });
      if (!confirmed[0]) throw new Error("The status was not saved.");
      // Can differ from the request, e.g. Registered becomes Waitlisted when full.
      return confirmed[0].registrationStatus;
    },
    onMutate: cache.cancelReads,
    onSuccess: async (registrationStatus) => {
      await cache.cancelReads();
      cache.update(row.registration["eventID;year"], () => ({
        registrationStatus,
      }));
    },
  });
}
