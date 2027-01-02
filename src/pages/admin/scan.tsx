import { useRef, useState } from "react";
import { useRouter } from "next/router";
import { QrReader } from "react-qr-reader";
import PageHeader from "@/components/Common/PageHeader";
import { RegistrationList } from "@/components/ProfilePage/AdminRegistrationsPanel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CAMERA_FACING_MODE } from "@/constants/registrations";
import { useProfileRegistrations } from "@/queries/adminRegistrations";

const RESCAN_DELAY_MS = 3000;

/**
 * Scans attendees' profile QR codes so execs can check them in.
 * `?event=<id>` shows only that event, this year's unless `&year=` is given.
 */
export default function ScanPage() {
  const { event, year } = useRouter().query;
  const [profileID, setProfileID] = useState<string | null>(null);
  const [isUnknownCode, setUnknownCode] = useState(false);
  const lastClosed = useRef({ profileID: "", at: 0 });

  // QrReader only ever calls the first render's callback, so this must not read state.
  const handleScan = (text: string) => {
    const scannedID = text.match(/\/profile\/([^/?#]+)/)?.[1];
    setUnknownCode(!scannedID);
    if (!scannedID) return;

    // The code is often still in view when the modal closes.
    const { profileID: closedID, at } = lastClosed.current;
    if (scannedID === closedID && Date.now() - at < RESCAN_DELAY_MS) return;

    // Ignore scans while a modal is open.
    setProfileID((openID) => openID ?? scannedID);
  };

  const closeModal = () => {
    lastClosed.current = { profileID: profileID ?? "", at: Date.now() };
    setProfileID(null);
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeader
        title="Scanner"
        subtitle="Scan an attendee's profile QR code to check them in."
      />
      <div className="relative overflow-hidden rounded-2xl bg-bt-blue-700">
        {/* Sits behind the video, so it only shows while there is no camera. */}
        <p className="absolute inset-0 grid place-content-center p-8 text-center text-sm text-bt-blue-0">
          Allow camera access to start scanning.
        </p>
        <QrReader
          constraints={{ facingMode: CAMERA_FACING_MODE.BACK }}
          scanDelay={250}
          videoStyle={{ objectFit: "cover" }}
          onResult={(result) => result && handleScan(result.getText())}
        />
        <div className="pointer-events-none absolute inset-12 rounded-2xl border-2 border-white/70" />
      </div>
      <p role="status" className="text-center text-sm text-bt-blue-0">
        {isUnknownCode && "That isn't a BizTech profile QR code. Try another."}
      </p>
      {profileID && (
        <AttendeeModal
          profileID={profileID}
          eventKey={event && `${event};${year ?? new Date().getFullYear()}`}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

function AttendeeModal({
  profileID,
  eventKey,
  onClose,
}: {
  profileID: string;
  eventKey?: string;
  onClose: () => void;
}) {
  const { data } = useProfileRegistrations(profileID);
  const person = data?.[0]?.registration;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-lg border-bt-blue-300 bg-bt-blue-500 text-white [&>button]:right-3 [&>button]:top-3 [&>button]:p-2 [&>button_svg]:h-6 [&>button_svg]:w-6">
        <DialogTitle className="pr-10 leading-normal">
          {person
            ? `${person.fname} ${person.basicInformation?.lname ?? ""}`
            : "Attendee"}
        </DialogTitle>
        <div className="max-h-[70dvh] space-y-4 overflow-y-auto">
          <RegistrationList profileID={profileID} eventKey={eventKey} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
