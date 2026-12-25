import React, { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { EventFormSchema, eventFormSchema } from "./EventFormSchema";
import { EventFormErrorSummary } from "./EventFormErrorSummary";
import { FormCheckbox } from "./FormComponents/FormCheckbox";
import { FormInput } from "./FormComponents/FormInput";
import { FormTextarea } from "./FormComponents/FormTextarea";
import { FormDatePicker } from "./FormComponents/FormDatePicker";
import { FormSelect } from "./FormComponents/FormSelect";
import { CustomQuestions } from "./CustomQuestions";
import { EventPreview } from "./EventPreview";
import { SubCheckInsEditor } from "./SubCheckInsEditor";
import EventThumbnailUploader from "./EventThumbnailUploader";
import {
  EVENT_PAGE_MODULES,
  EVENT_PAGE_MODULE_TYPES,
  normalizeEventPageConfig,
  normalizeEventPageModules,
  type EventPageModule,
  type EventPageModuleType,
} from "@/lib/eventPageConfig";
import Link from "next/link";
import {
  DEFAULT_REGISTRATION_FORM_KEY,
  REGISTRATION_FORM_OPTIONS,
} from "@/features/registrationForms/registry";
import {
  DEFAULT_PARTNER_REGISTRATION_FORM_KEY,
  PARTNER_REGISTRATION_FORM_OPTIONS,
} from "@/features/registrationForms/partnerRegistry";
import {
  ArrowDown,
  ListChecks,
  ImageIcon,
  FileText,
  Calendar,
  DollarSign,
  Users,
  ExternalLink,
  Save,
  Send,
  CheckCircle2,
  ArrowLeft,
  ArrowUp,
  MapPin,
  Link as LinkIcon,
  LayoutGrid,
  Settings,
} from "lucide-react";

interface EventFormProps {
  initialData?: Partial<EventFormSchema>;
  onSubmit: (data: EventFormSchema) => Promise<EventFormSchema | void>;
  eventId?: string; // Add this prop for constructing URLs
  eventYear?: string; // Add this prop for constructing URLs
}

const SectionCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  field?: string;
  invalid?: boolean;
}> = ({ icon, title, children, field, invalid }) => (
  <div
    data-event-field={field}
    data-invalid={invalid || undefined}
    tabIndex={field ? -1 : undefined}
    className="rounded-xl border border-bt-blue-300/30 bg-bt-blue-500/40 p-5 space-y-4"
  >
    <div className="flex items-center gap-2.5">
      <span className="text-bt-green-300">{icon}</span>
      <h4 className="text-sm font-semibold text-white tracking-wide uppercase">
        {title}
      </h4>
    </div>
    {children}
  </div>
);

const visibilityOptions: Array<{
  value: EventPageModule["visibility"];
  label: string;
}> = [
  { value: "public", label: "Public" },
  { value: "signedIn", label: "Signed in" },
  { value: "registered", label: "Registered" },
  { value: "checkedIn", label: "Checked in" },
  { value: "admin", label: "Admin only" },
];

export const EventForm: React.FC<EventFormProps> = ({
  initialData,
  onSubmit,
  eventId,
  eventYear,
}) => {
  const editorRef = useRef<HTMLFormElement>(null);
  const initialEventPage = normalizeEventPageConfig(initialData?.eventPage);

  const form = useForm<EventFormSchema>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      customQuestions: [],
      subCheckIns: [],
      isApplicationBased: false,
      nonBizTechAllowed: false,
      startDate: new Date(),
      endDate: new Date(),
      eventName: "",
      eventSlug: "",
      description: "",
      capacity: 0,
      location: "",
      price: 0,
      imageUrl: "",
      deadline: new Date(),
      partnerDescription: "",
      partnerCustomQuestions: [],
      nonMemberPrice: 0,
      isPublished: false,
      isCompleted: false,
      registrationFormKey: DEFAULT_REGISTRATION_FORM_KEY,
      partnerRegistrationFormKey: DEFAULT_PARTNER_REGISTRATION_FORM_KEY,
      ...initialData,
      eventPage: initialEventPage,
    },
    mode: "onChange",
    shouldFocusError: false,
  });

  const imageUrl = useWatch({ control: form.control, name: "imageUrl" });
  const eventName = useWatch({ control: form.control, name: "eventName" });
  const isPublished = useWatch({ control: form.control, name: "isPublished" });
  const isCompleted = useWatch({ control: form.control, name: "isCompleted" });
  const nonBizTechAllowed = useWatch({
    control: form.control,
    name: "nonBizTechAllowed",
  });
  const eventSlug = useWatch({ control: form.control, name: "eventSlug" });
  const registrationFormKey = useWatch({
    control: form.control,
    name: "registrationFormKey",
  });
  const usesCustomRegistrationForm =
    registrationFormKey !== DEFAULT_REGISTRATION_FORM_KEY;
  const partnerRegistrationFormKey = useWatch({
    control: form.control,
    name: "partnerRegistrationFormKey",
  });
  const usesCustomPartnerRegistrationForm =
    partnerRegistrationFormKey !== DEFAULT_PARTNER_REGISTRATION_FORM_KEY;
  const eventPageModules = useWatch({
    control: form.control,
    name: "eventPage.modules",
  });
  const orderedEventPageModules = normalizeEventPageModules(eventPageModules);

  const setEventPageModules = (modules: EventPageModule[]) => {
    form.setValue(
      "eventPage.modules",
      modules.map((module, index) => ({
        ...module,
        order: index + 1,
      })),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const toggleEventPageModule = (moduleId: EventPageModuleType) => {
    const existingModule = orderedEventPageModules.find(
      (module) => module.id === moduleId,
    );

    if (existingModule) {
      setEventPageModules(
        orderedEventPageModules.filter((module) => module.id !== moduleId),
      );
      return;
    }

    setEventPageModules([
      ...orderedEventPageModules,
      {
        id: moduleId,
        order: orderedEventPageModules.length + 1,
        visibility: "public",
        config: {},
      },
    ]);
  };

  const updateModuleVisibility = (
    moduleId: EventPageModuleType,
    visibility: EventPageModule["visibility"],
  ) => {
    setEventPageModules(
      orderedEventPageModules.map((module) =>
        module.id === moduleId ? { ...module, visibility } : module,
      ),
    );
  };

  const moveEventPageWidgetModule = (
    moduleId: EventPageModuleType,
    direction: -1 | 1,
  ) => {
    const fixedModules = orderedEventPageModules.filter(
      (module) => module.id === "registration",
    );
    const widgetModules = orderedEventPageModules.filter(
      (module) => module.id !== "registration",
    );
    const widgetIndex = widgetModules.findIndex(
      (module) => module.id === moduleId,
    );
    const targetIndex = widgetIndex + direction;

    if (
      widgetIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= widgetModules.length
    ) {
      return;
    }

    const nextWidgetModules = [...widgetModules];
    [nextWidgetModules[widgetIndex], nextWidgetModules[targetIndex]] = [
      nextWidgetModules[targetIndex],
      nextWidgetModules[widgetIndex],
    ];

    setEventPageModules([...fixedModules, ...nextWidgetModules]);
  };

  const {
    errors,
    isDirty: formIsDirty,
    isSubmitting,
    submitCount,
  } = form.formState;

  // Add event listener for tab/window closing
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (formIsDirty && !isSubmitting) {
        e.preventDefault();
        e.returnValue = ""; // Required for Chrome
        return ""; // Required for other browsers
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [formIsDirty, isSubmitting]);

  useEffect(() => {
    if (editorRef.current) editorRef.current.inert = isSubmitting;
  }, [isSubmitting]);

  const saveEvent = async (data: EventFormSchema) => {
    try {
      const savedData = await onSubmit(data);
      form.reset(savedData ?? data);
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? error.message
          : error;
      toast({
        title: "Unable to save event",
        description:
          typeof message === "string" && message
            ? message
            : "Try saving again.",
        variant: "destructive",
      });
    }
  };

  const handlePublish = form.handleSubmit((data) =>
    saveEvent({ ...data, isPublished: !data.isPublished }),
  );
  const handleComplete = form.handleSubmit((data) =>
    saveEvent({ ...data, isCompleted: !data.isCompleted }),
  );

  const startDate = useWatch({ control: form.control, name: "startDate" });
  const previewSlug = initialData ? eventId : eventSlug || "[slug]";
  const previewYear = initialData
    ? eventYear
    : (startDate?.getFullYear() ?? "[year]");
  const registrationUrl = `https://ubcbiztech.com/event/${previewSlug}/${previewYear}/register`;

  return (
    <div className="text-white px-4 py-6 sm:px-6 lg:px-8 max-w-[1600px] mx-auto w-full">
      <Form {...form}>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className="text-bt-blue-100 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  {initialData
                    ? `Edit Event — ${eventName || "Untitled"}`
                    : "Create New Event"}
                </h1>
                {formIsDirty && (
                  <p className="mt-0.5 text-xs text-bt-blue-100">
                    Unsaved changes
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="submit"
                form="event-settings-form"
                variant="green"
                className="gap-1.5"
                disabled={isSubmitting}
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? "Saving…" : "Save"}
              </Button>
              {initialData && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-1.5"
                    onClick={handlePublish}
                    disabled={isSubmitting}
                  >
                    <Send className="w-4 h-4" />
                    {isPublished ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-1.5"
                    onClick={handleComplete}
                    disabled={isSubmitting}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                  </Button>
                </>
              )}
            </div>
          </div>

          <EventFormErrorSummary
            editorRef={editorRef}
            errors={errors}
            submitCount={submitCount}
          />

          {initialData && (
            <div className="rounded-xl border border-bt-blue-300/30 bg-bt-blue-500/40 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <FormCheckbox
                  name="isPublished"
                  label="Published"
                  disabled={true}
                />
                <FormCheckbox
                  name="isCompleted"
                  label="Completed"
                  disabled={true}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 text-sm">
                <Link
                  href={`/event/${eventId}/${eventYear}/register`}
                  className="inline-flex items-center gap-1.5 text-bt-green-300 hover:underline"
                  target="_blank"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  User Registration Page
                </Link>
                <Link
                  href={`/event/${eventId}/${eventYear}/register/partner`}
                  className="inline-flex items-center gap-1.5 text-bt-green-300 hover:underline"
                  target="_blank"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Partner Registration Page
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.3fr] gap-8">
            {/* Left Column — Live Preview */}
            <div className="order-2 xl:order-1">
              <div className="sticky top-6">
                <SectionCard
                  icon={<FileText className="w-4 h-4" />}
                  title="Live Preview"
                >
                  <EventPreview form={form} />
                </SectionCard>
              </div>
            </div>

            {/* Right Column — Form Sections */}
            <form
              id="event-settings-form"
              ref={editorRef}
              noValidate
              onSubmit={form.handleSubmit(saveEvent)}
              className="order-1 min-w-0 space-y-5 xl:order-2 [&_[aria-invalid=true]]:border-bt-red-200 [&_[aria-invalid=true]]:ring-1 [&_[aria-invalid=true]]:ring-bt-red-200 [&_[data-invalid=true]]:border-bt-red-200"
            >
              {/* Settings */}
              <SectionCard
                icon={<Settings className="w-4 h-4" />}
                title="Event Settings"
              >
                <div className="space-y-1.5">
                  <FormSelect
                    name="registrationFormKey"
                    label="Registration Form"
                    options={REGISTRATION_FORM_OPTIONS}
                  />
                  <p className="text-xs leading-5 text-bt-blue-100">
                    Select the attendee registration experience for this event.
                  </p>
                </div>
                <FormSelect
                  name="partnerRegistrationFormKey"
                  label="Partner Registration Form"
                  options={PARTNER_REGISTRATION_FORM_OPTIONS}
                />
                <FormCheckbox
                  name="isApplicationBased"
                  label="This is an application based event (i.e. you will accept / reject applicants)"
                />
                <FormCheckbox
                  name="nonBizTechAllowed"
                  label="Non-BizTech members allowed?"
                />
              </SectionCard>

              {/* Cover Photo */}
              <SectionCard
                icon={<ImageIcon className="w-4 h-4" />}
                title="Cover Photo"
                field="imageUrl"
                invalid={submitCount > 0 && Boolean(errors.imageUrl)}
              >
                <EventThumbnailUploader
                  value={imageUrl}
                  onChange={(url) =>
                    form.setValue("imageUrl", url, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  label="Cover Photo*"
                  maxSizeMB={5}
                />
              </SectionCard>

              {/* Event Information */}
              <SectionCard
                icon={<FileText className="w-4 h-4" />}
                title="Event Information"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <FormInput name="eventName" label="Event Name*" />
                  </div>
                  <FormInput
                    name="eventSlug"
                    label="Event Slug (URL)*"
                    disabled={!!initialData}
                  />
                  <FormInput name="capacity" label="Capacity*" type="number" />
                </div>
                <div className="rounded-lg bg-bt-blue-600/60 border border-bt-blue-300/20 px-3 py-2 text-xs text-bt-blue-100 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-bt-green-300 font-medium mb-1">
                    <LinkIcon className="w-3 h-3" />
                    URL Preview
                  </div>
                  <div className="truncate">Attendee: {registrationUrl}</div>
                  <div className="truncate">
                    Partner: {registrationUrl}/partner
                  </div>
                </div>
                <FormTextarea name="description" label="Description*" />
              </SectionCard>

              <SectionCard
                icon={<LayoutGrid className="w-4 h-4" />}
                title="Event Page"
                field="eventPage"
                invalid={submitCount > 0 && Boolean(errors.eventPage)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    name="eventPage.subtitle"
                    label="Subtitle"
                    placeholder="Hosted by UBC BizTech"
                  />
                  <div className="sm:col-span-2">
                    <FormInput
                      name="eventPage.externalUrl"
                      label="External Link"
                      placeholder="https://..."
                      type="url"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {EVENT_PAGE_MODULE_TYPES.map((moduleId) => {
                    const moduleDefinition = EVENT_PAGE_MODULES[moduleId];
                    const index = orderedEventPageModules.findIndex(
                      (module) => module.id === moduleId,
                    );
                    const enabledModule = orderedEventPageModules[index];
                    const isRegistrationModule = moduleId === "registration";
                    const orderedWidgetModules = orderedEventPageModules.filter(
                      (module) => module.id !== "registration",
                    );
                    const widgetIndex = orderedWidgetModules.findIndex(
                      (module) => module.id === moduleId,
                    );

                    return (
                      <div
                        key={moduleId}
                        data-event-field={
                          enabledModule
                            ? `eventPage.modules.${index}`
                            : undefined
                        }
                        data-invalid={
                          (submitCount > 0 &&
                            Boolean(errors.eventPage?.modules?.[index])) ||
                          undefined
                        }
                        tabIndex={enabledModule ? -1 : undefined}
                        className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/50 p-4"
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {moduleDefinition.title}
                            </p>
                            <p className="mt-1 text-xs text-bt-blue-100">
                              {moduleDefinition.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {enabledModule && (
                              <>
                                {isRegistrationModule ? (
                                  <span className="rounded-md border border-bt-blue-300/30 px-3 py-2 text-xs font-semibold text-bt-blue-100">
                                    Fixed position
                                  </span>
                                ) : (
                                  <>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon"
                                      onClick={() =>
                                        moveEventPageWidgetModule(moduleId, -1)
                                      }
                                      disabled={widgetIndex <= 0}
                                      aria-label={`Move ${moduleDefinition.title} up`}
                                    >
                                      <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon"
                                      onClick={() =>
                                        moveEventPageWidgetModule(moduleId, 1)
                                      }
                                      disabled={
                                        widgetIndex ===
                                        orderedWidgetModules.length - 1
                                      }
                                      aria-label={`Move ${moduleDefinition.title} down`}
                                    >
                                      <ArrowDown className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                                <div className="w-36">
                                  <Select
                                    value={enabledModule.visibility}
                                    onValueChange={(value) =>
                                      updateModuleVisibility(
                                        moduleId,
                                        value as EventPageModule["visibility"],
                                      )
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {visibilityOptions.map((option) => (
                                        <SelectItem
                                          key={option.value}
                                          value={option.value}
                                        >
                                          {option.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </>
                            )}
                            <Button
                              type="button"
                              variant={enabledModule ? "green" : "outline"}
                              size="sm"
                              onClick={() => toggleEventPageModule(moduleId)}
                            >
                              {enabledModule ? "Enabled" : "Enable"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>

              {/* Date & Time */}
              <SectionCard
                icon={<Calendar className="w-4 h-4" />}
                title="Date & Time"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormDatePicker
                    name="startDate"
                    label="Start Date &amp; Time*"
                    dependentField="endDate"
                  />
                  <FormDatePicker name="endDate" label="End Date &amp; Time*" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormDatePicker
                    name="deadline"
                    label="Registration Deadline*"
                  />
                </div>
              </SectionCard>

              {/* Location & Links */}
              <SectionCard
                icon={<MapPin className="w-4 h-4" />}
                title="Location"
              >
                <FormInput name="location" label="Location*" />
              </SectionCard>

              {/* Sub-check-ins */}
              <SectionCard
                icon={<ListChecks className="w-4 h-4" />}
                title="Sub-check-ins"
              >
                <SubCheckInsEditor />
              </SectionCard>

              {/* Pricing */}
              <SectionCard
                icon={<DollarSign className="w-4 h-4" />}
                title="Pricing"
              >
                <div className="space-y-4">
                  <FormInput name="price" label="Member Price" type="number" />
                  {!nonBizTechAllowed && (
                    <p className="text-sm text-bt-blue-100">
                      Enable &quot;Non-BizTech members allowed?&quot; above to
                      set different pricing for non-members
                    </p>
                  )}
                  {nonBizTechAllowed && (
                    <FormInput
                      name="nonMemberPrice"
                      label="Non-Member Price"
                      type="number"
                    />
                  )}
                </div>
              </SectionCard>

              {/* Partner Information */}
              <SectionCard
                icon={<Users className="w-4 h-4" />}
                title="Attendee Registration Questions"
                field="customQuestions"
                invalid={
                  submitCount > 0 &&
                  Boolean(
                    usesCustomRegistrationForm
                      ? errors.customQuestions
                      : (errors.customQuestions?.root ??
                          errors.customQuestions?.message),
                  )
                }
              >
                {usesCustomRegistrationForm && (
                  <p className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/45 px-3 py-2 text-xs leading-5 text-bt-blue-100">
                    This form&apos;s questions are managed in code. Select the
                    default registration form to edit questions here.
                  </p>
                )}
                <div
                  aria-disabled={usesCustomRegistrationForm}
                  className={
                    usesCustomRegistrationForm
                      ? "pointer-events-none select-none opacity-45 grayscale"
                      : ""
                  }
                >
                  <fieldset
                    disabled={usesCustomRegistrationForm}
                    className="m-0 min-w-0 border-0 p-0"
                  >
                    <CustomQuestions
                      control={form.control}
                      name="customQuestions"
                      label="Attendee Custom Questions"
                    />
                  </fieldset>
                </div>
              </SectionCard>

              {/* Partner Information */}
              <SectionCard
                icon={<Users className="w-4 h-4" />}
                title="Partner Event Information"
                field="partnerCustomQuestions"
                invalid={
                  submitCount > 0 &&
                  Boolean(
                    usesCustomPartnerRegistrationForm
                      ? errors.partnerCustomQuestions
                      : (errors.partnerCustomQuestions?.root ??
                          errors.partnerCustomQuestions?.message),
                  )
                }
              >
                <FormTextarea
                  name="partnerDescription"
                  label="Partner Description*"
                />
                {usesCustomPartnerRegistrationForm ? (
                  <p className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/45 px-3 py-2 text-xs leading-5 text-bt-blue-100">
                    This form&apos;s questions are managed in code. Select the
                    default partner registration form to edit questions here.
                  </p>
                ) : (
                  <CustomQuestions
                    control={form.control}
                    name="partnerCustomQuestions"
                    label="Partner Custom Questions"
                  />
                )}
              </SectionCard>
            </form>
          </div>
        </div>
      </Form>
    </div>
  );
};
