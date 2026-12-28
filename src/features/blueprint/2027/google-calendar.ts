import { formatLocalDateTime, getEventTitle, TIME_ZONE } from "./calendar";
import type { Session } from "./data/sessions";

interface TokenClient {
  requestAccessToken: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string }) => void;
            error_callback: () => void;
          }) => TokenClient;
        };
      };
    };
  }
}

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const SCOPE = "https://www.googleapis.com/auth/calendar.events.owned";
const EVENTS_URL =
  "https://www.googleapis.com/calendar/v3/calendars/primary/events";

export const getEventId = (sessionId: string) =>
  `bp2027${Array.from(new TextEncoder().encode(sessionId), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")}`;

export const requestGoogleToken = () =>
  new Promise<string | undefined>((resolve) => {
    if (!window.google || !GOOGLE_CLIENT_ID) return resolve(undefined);
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPE,
        callback: ({ access_token }) => resolve(access_token),
        error_callback: () => resolve(undefined),
      })
      .requestAccessToken();
  });

export async function saveToGoogleCalendar(sessions: Session[], token: string) {
  for (const session of sessions) {
    const id = getEventId(session.id);
    const send = (url: string, method: string) =>
      fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status: "confirmed",
          summary: getEventTitle(session),
          description: session.description,
          location: session.location,
          start: {
            dateTime: formatLocalDateTime(session.startDate),
            timeZone: TIME_ZONE,
          },
          end: {
            dateTime: formatLocalDateTime(session.endDate),
            timeZone: TIME_ZONE,
          },
        }),
      });

    let response = await send(EVENTS_URL, "POST");
    if (response.status === 409) {
      response = await send(`${EVENTS_URL}/${id}`, "PUT");
    }
    if (!response.ok) {
      throw new Error(`Google Calendar returned ${response.status}`);
    }
  }
}
