import { useEffect, useId, useReducer, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import Head from "next/head";
import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  QuestionField,
  type QuestionControlProps,
} from "./components/QuestionField";
import { RegistrationComplete } from "./RegistrationComplete";
import { RegistrationLogoCloud } from "./components/RegistrationLogoCloud";
import {
  BLUEPRINT_CONTACT_EMAIL,
  registrationFlowReducer,
  type RegistrationAction,
  type RegistrationFlow,
} from "./registrationFlow";
import styles from "./RegistrationLayout.module.css";

type Group = { id: string; label: string; description: string };
type Question<Values extends FieldValues> = {
  group: string;
  field: FieldPath<Values>;
  label: string;
  required: boolean;
  readOnly?: boolean;
  description?: string;
  hint?: string;
};

type LayoutProps<Values extends FieldValues, Entry extends Question<Values>> = {
  form: UseFormReturn<Values>;
  groups: readonly [Group, ...Group[]];
  questions: readonly Entry[];
  variant: "attendee" | "partner";
  welcomeBody: string;
  formLabel: string;
  email?: string;
  renderControl: (
    question: Entry,
    common: QuestionControlProps,
    formId: string,
  ) => ReactNode;
  answer: (field: Entry["field"]) => string;
  isRequired?: (question: Entry) => boolean;
  validateSection?: (group: string) => boolean;
  submitting?: boolean;
  busyLabel?: string;
  onSubmit?: (values: Values) => Promise<void | "redirecting">;
};

function questionControl(shell: HTMLElement | null, field: string) {
  return shell?.querySelector<HTMLElement>(
    `[data-question-field="${field}"] :is(input, select, textarea):not(:disabled)`,
  );
}

export function RegistrationLayout<
  Values extends FieldValues,
  Entry extends Question<Values>,
>({
  form,
  groups,
  questions,
  variant,
  welcomeBody,
  formLabel,
  email,
  renderControl,
  answer,
  isRequired,
  validateSection,
  submitting,
  busyLabel,
  onSubmit,
}: LayoutProps<Values, Entry>) {
  const formId = useId();
  const [flow, dispatch] = useReducer(
    (state: RegistrationFlow, action: RegistrationAction) =>
      registrationFlowReducer(state, action, groups, questions),
    { kind: "welcome" },
  );
  const [direction, setDirection] = useState("forward");
  const heading = useRef<HTMLHeadingElement>(null);
  const shell = useRef<HTMLElement>(null);
  const submitLock = useRef(false);
  const mode = onSubmit ? "live" : "preview";
  const busy = submitting || form.formState.isSubmitting;
  const currentGroup =
    flow.kind === "section"
      ? groups.find(({ id }) => id === flow.group)
      : undefined;
  const progressSteps = [...groups, { id: "review", label: "Review" }];
  const currentStepIndex = progressSteps.findIndex(
    ({ id }) => id === (flow.kind === "section" ? flow.group : flow.kind),
  );
  const questionsForGroup = (group: string) =>
    questions.filter((question) => question.group === group);
  const currentQuestions =
    flow.kind === "section" ? questionsForGroup(flow.group) : [];

  function questionError(field: Entry["field"]) {
    const error = form.getFieldState(field, form.formState).error;
    return error?.message ?? error?.root?.message;
  }

  const firstField = currentQuestions[0]?.field;
  useEffect(() => {
    const frame = shell.current;
    if (!frame) return;

    const circle = document.createElement("span");
    circle.className = styles.invertedCursor;
    circle.setAttribute("aria-hidden", "true");
    document.body.append(circle);

    let point: { x: number; y: number } | undefined;

    function hideCursor() {
      point = undefined;
      circle.removeAttribute("data-visible");
    }

    const updateCursor = () => {
      if (!point) return;
      const { x, y } = point;
      const visible = frame.contains(document.elementFromPoint(x, y));
      if (visible) {
        circle.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      }
      circle.toggleAttribute("data-visible", visible);
    };

    function moveCursor(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        hideCursor();
        return;
      }
      point = { x: event.clientX, y: event.clientY };
      updateCursor();
    }

    document.addEventListener("pointermove", moveCursor);
    document.addEventListener("pointerdown", moveCursor);
    document.documentElement.addEventListener("pointerleave", hideCursor);
    window.addEventListener("blur", hideCursor);
    window.addEventListener("scroll", updateCursor, true);
    return () => {
      document.removeEventListener("pointermove", moveCursor);
      document.removeEventListener("pointerdown", moveCursor);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      window.removeEventListener("scroll", updateCursor, true);
      circle.remove();
    };
  }, []);
  useEffect(() => {
    if (flow.kind !== "welcome") {
      shell.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
    if (flow.kind === "section") {
      const field = flow.mode === "editing" ? flow.focusField : firstField;
      if (field) {
        questionControl(shell.current, field)?.focus({
          preventScroll: flow.mode !== "editing",
        });
      }
    } else heading.current?.focus({ preventScroll: true });
  }, [flow, firstField]);

  async function advance() {
    if (busy || submitLock.current) return;
    if (flow.kind === "welcome") {
      setDirection("forward");
      dispatch({ type: "start" });
      return;
    }
    if (flow.kind === "complete") return;
    form.clearErrors("root");
    submitLock.current = true;
    try {
      if (flow.kind === "section") {
        const valid = await form.trigger(
          currentQuestions.map(({ field }) => field),
        );
        const validSection = validateSection?.(flow.group) ?? true;
        if (valid && validSection) {
          setDirection("forward");
          dispatch({ type: "next" });
        } else {
          const invalid = currentQuestions.find(
            ({ field }) => form.getFieldState(field).error,
          );
          if (invalid) questionControl(shell.current, invalid.field)?.focus();
        }
        return;
      }
      await form.handleSubmit(
        async (submitted) => {
          if ((await onSubmit?.(submitted)) !== "redirecting") {
            dispatch({ type: "complete" });
          }
        },
        (errors) => {
          const invalid = questions.find(
            ({ field }) =>
              form.getFieldState(field, { ...form.formState, errors }).error,
          );
          if (invalid) dispatch({ type: "edit", field: invalid.field });
        },
      )();
    } catch (error) {
      form.setError("root", {
        message:
          error &&
          typeof error === "object" &&
          "message" in error &&
          typeof error.message === "string"
            ? error.message
            : "Unable to submit registration. Please try again.",
      });
    } finally {
      submitLock.current = false;
    }
  }

  return (
    <section
      ref={shell}
      className={styles.shell}
      data-mode={mode}
      data-step={flow.kind}
      data-variant={variant}
    >
      <Head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,14,350;1,60,400&display=swap"
        />
      </Head>
      {mode === "preview" && (
        <p className={styles.previewNote}>
          Preview only. No files are uploaded and no registration is created.
        </p>
      )}
      {flow.kind === "complete" ? (
        <RegistrationComplete
          email={email ?? ""}
          preview={mode === "preview"}
        />
      ) : flow.kind === "welcome" ? (
        <div className={styles.welcome}>
          <RegistrationLogoCloud />
          <div className={styles.welcomeContent}>
            <h2 ref={heading} tabIndex={-1} className={styles.welcomeTitle}>
              BluePrint <span className={styles.techWeek}>Tech Week</span>{" "}
              <span className={styles.registrationSubtitle}>
                {variant === "partner"
                  ? "Partner Registration"
                  : "Attendee Registration"}
              </span>
            </h2>
            <p className={styles.welcomeBody}>
              {welcomeBody}{" "}
              <a
                href={`mailto:${BLUEPRINT_CONTACT_EMAIL}`}
                className={styles.contactLink}
              >
                {BLUEPRINT_CONTACT_EMAIL}
              </a>
              .
            </p>
            <Button
              type="button"
              className={`${styles.primaryButton} ${styles.startButton}`}
              onClick={() => void advance()}
            >
              Start
            </Button>
          </div>
        </div>
      ) : (
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void advance();
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              flow.kind === "review" &&
              event.target instanceof HTMLInputElement
            ) {
              event.preventDefault();
            }
          }}
          aria-label={formLabel}
          aria-busy={busy}
          className={styles.form}
        >
          <div aria-hidden="true" className={styles.questionnaireBackdrop} />
          <div className={styles.navigation}>
            <nav aria-label="Registration sections">
              <ol className={styles.groups}>
                {progressSteps.map((group, index) => (
                  <li
                    key={group.id}
                    data-complete={index <= currentStepIndex}
                    aria-current={
                      (flow.kind === "review" ? "review" : flow.group) ===
                      group.id
                        ? "step"
                        : undefined
                    }
                  >
                    <span className={styles.segment} aria-hidden="true" />
                    <span className={styles.srOnly}>{group.label}</span>
                  </li>
                ))}
              </ol>
            </nav>
            <nav
              className={styles.actions}
              aria-label="Registration navigation"
            >
              <Button
                type="button"
                variant="ghost"
                aria-label={
                  flow.kind === "section" && flow.mode === "editing"
                    ? "Back to review"
                    : "Back"
                }
                disabled={busy}
                onClick={() => {
                  setDirection("backward");
                  dispatch({ type: "back" });
                }}
              >
                <ArrowLeft size={16} aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                aria-label={
                  flow.kind === "review"
                    ? mode === "preview"
                      ? "Finish preview"
                      : "Submit registration"
                    : flow.mode === "editing"
                      ? "Return to review"
                      : "Continue"
                }
                disabled={busy}
                onClick={() => void advance()}
              >
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </nav>
          </div>
          <div
            key={flow.kind === "section" ? flow.group : flow.kind}
            className={styles.page}
            data-direction={direction}
            data-personal={flow.kind === "section" && flow.group === "personal"}
          >
            <div className={styles.pageIntro}>
              <h2 ref={heading} tabIndex={-1} className={styles.title}>
                {currentGroup?.label ?? "Check your details"}
              </h2>
              <p className={styles.sectionDescription}>
                {currentGroup?.description ??
                  "Review your answers before submitting your registration."}
              </p>
            </div>
            {flow.kind === "review" ? (
              <div className={styles.review}>
                {groups.map((group) => (
                  <section key={group.id} aria-label={group.label}>
                    <h3 className={styles.reviewHeading}>{group.label}</h3>
                    <dl>
                      {questionsForGroup(group.id).map(
                        ({ field, label, readOnly }) => (
                          <div key={field} className={styles.reviewRow}>
                            <div>
                              <dt>{label}</dt>
                              <dd>{answer(field)}</dd>
                            </div>
                            {!readOnly && (
                              <button
                                type="button"
                                disabled={busy}
                                className={styles.edit}
                                aria-label={`Edit ${label}`}
                                onClick={() => {
                                  setDirection("backward");
                                  dispatch({ type: "edit", field });
                                }}
                              >
                                <Pencil size={18} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        ),
                      )}
                    </dl>
                  </section>
                ))}
              </div>
            ) : (
              <div className={styles.fields}>
                {currentQuestions.map((question) => (
                  <QuestionField
                    key={question.field}
                    id={`${formId}-${question.field}`}
                    field={question.field}
                    label={question.label}
                    required={isRequired?.(question) ?? question.required}
                    description={question.description}
                    hint={question.hint}
                    error={questionError(question.field)}
                  >
                    {(common) => renderControl(question, common, formId)}
                  </QuestionField>
                ))}
              </div>
            )}
            {form.formState.errors.root?.message && (
              <p role="alert" className={styles.error}>
                {form.formState.errors.root.message}
              </p>
            )}
            <div className={styles.confirmActions}>
              <Button
                type="submit"
                className={`${styles.primaryButton} ${styles.okButton}`}
                disabled={busy}
              >
                {busy
                  ? (busyLabel ?? "Submitting...")
                  : flow.kind === "review"
                    ? "Submit"
                    : "OK"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
