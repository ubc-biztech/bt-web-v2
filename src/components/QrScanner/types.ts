import { Dispatch, SetStateAction } from "react";
import { Registration } from "@/types/types";

export interface QrProps {
  event: { id: string; year: string };
  rows: Registration[];
  onCheckedIn: (id: string) => void;
  isQrReaderToggled: boolean;
  setQrReaderToggled: Dispatch<SetStateAction<boolean>>;
}
