export const BLUEPRINT_CONTACT_EMAIL = "blueprint@ubcbiztech.com";

export type RegistrationFlow<Group = string, Field = string> =
  | { kind: "welcome" }
  | { kind: "section"; group: Group; mode: "filling" }
  | { kind: "section"; group: Group; mode: "editing"; focusField: Field }
  | { kind: "review" }
  | { kind: "complete" };

export type RegistrationAction<Field = string> =
  | { type: "start" }
  | { type: "next" }
  | { type: "back" }
  | { type: "edit"; field: Field }
  | { type: "complete" };

export function registrationFlowReducer<Group, Field>(
  state: RegistrationFlow<Group, Field>,
  action: RegistrationAction<Field>,
  groups: readonly [{ id: Group }, ...{ id: Group }[]],
  questions: readonly { group: Group; field: Field }[],
): RegistrationFlow<Group, Field> {
  switch (action.type) {
    case "start":
      return state.kind === "welcome"
        ? { kind: "section", group: groups[0].id, mode: "filling" }
        : state;
    case "next": {
      if (state.kind !== "section") return state;
      if (state.mode === "editing") return { kind: "review" };
      const next = groups[groups.findIndex(({ id }) => id === state.group) + 1];
      return next
        ? { kind: "section", group: next.id, mode: "filling" }
        : { kind: "review" };
    }
    case "back": {
      if (state.kind === "review") {
        const last = groups[groups.length - 1];
        return { kind: "section", group: last.id, mode: "filling" };
      }
      if (state.kind !== "section") return state;
      if (state.mode === "editing") return { kind: "review" };
      const previous =
        groups[groups.findIndex(({ id }) => id === state.group) - 1];
      return previous
        ? { kind: "section", group: previous.id, mode: "filling" }
        : { kind: "welcome" };
    }
    case "edit": {
      if (state.kind !== "review") return state;
      const question = questions.find(({ field }) => field === action.field);
      return question
        ? {
            kind: "section",
            group: question.group,
            mode: "editing",
            focusField: action.field,
          }
        : state;
    }
    case "complete":
      return state.kind === "review" ? { kind: "complete" } : state;
  }
}
