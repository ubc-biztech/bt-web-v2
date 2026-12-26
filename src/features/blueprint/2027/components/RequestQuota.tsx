import Image from "next/image";
import { MAX_CHAT_REQUESTS } from "../chats";

export default function RequestQuota({ used }: { used: number }) {
  return (
    <span aria-hidden className="flex shrink-0 gap-1">
      {Array.from({ length: MAX_CHAT_REQUESTS }, (_, index) => (
        <Image
          key={index}
          src={`/assets/2027/blueprint/mug-${index < used ? "filled" : "outlined"}.svg`}
          alt=""
          width={10}
          height={10}
        />
      ))}
    </span>
  );
}
