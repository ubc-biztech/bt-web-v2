import Image from "next/image";
import { useEffect, useRef } from "react";
import { BLUEPRINT_CONTACT_EMAIL } from "./registrationFlow";
import styles from "./RegistrationLayout.module.css";

export function RegistrationComplete({
  email,
  preview,
}: {
  email: string;
  preview: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div role="status" className={styles.completion}>
      <Image
        src="/assets/2027/blueprint/blueprint-registration-placeholder.svg"
        alt="BluePrint illustration placeholder"
        width={320}
        height={320}
        className={styles.completionImage}
      />
      <h2 ref={heading} tabIndex={-1} className={styles.title}>
        {preview ? "Preview complete" : "Registration submitted"}
      </h2>
      <p>
        Thank you for your registration for BluePrint Tech Week 2027. We will
        send any further information to {email}. If you have any questions,
        please reach out to us at{" "}
        <a
          href={`mailto:${BLUEPRINT_CONTACT_EMAIL}`}
          className={styles.contactLink}
        >
          {BLUEPRINT_CONTACT_EMAIL}
        </a>
        .
      </p>
      {preview && <p>Preview only. Nothing was saved.</p>}
    </div>
  );
}
