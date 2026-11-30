"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { fetchBackend } from "@/lib/db";
import { z } from "zod";
import { FormInput } from "./FormComponents/FormInput";
import { FormTextarea } from "./FormComponents/FormTextarea";
import ProfilePhotoUploader from "@/components/ProfilePage/ProfilePhotoUploader";
import { normalizeViewableMap } from "@/util/profile";
import {
  normalizePhoneNumber,
  optionalPhoneNumberSchema,
  validateSmsPhone,
} from "@/lib/profileContact";
import { stageProfileResume } from "@/lib/profileResume";
import type { PrivateProfileFields } from "@/queries/userProfile";
import type { BiztechProfile } from "./BizCardComponents";
import { ProfileContactFields } from "./ProfileContactFields";
import { ProfileResumeField } from "./ProfileResumeField";

export const profileFormSchema = z
  .object({
    description: z.string().min(1, "Description is required"),
    hobby1: z.string().optional(),
    hobby2: z.string().optional(),
    funQuestion1: z.string().optional(),
    funQuestion2: z.string().optional(),
    linkedIn: z
      .string()
      .optional()
      .refine(
        (val) =>
          !val || val.trim() === "" || z.string().url().safeParse(val).success,
        { message: "LinkedIn URL must be a valid URL" },
      ),
    profilePictureURL: z
      .string()
      .url("Profile picture URL must be a valid URL")
      .optional()
      .or(z.literal("")), // Allow empty strings
    additionalLink: z
      .string()
      .url("Additional link must be a valid URL")
      .optional()
      .or(z.literal("")), // Allow empty strings
    phoneNumber: optionalPhoneNumberSchema,
    allowSmsNotifications: z.boolean(),
    viewableMap: z.record(
      z.string(),
      z.boolean({
        required_error: "Viewable map values must be boolean",
      }),
    ),
  })
  .superRefine(validateSmsPhone);

interface ProfileFormSchema extends z.infer<typeof profileFormSchema> {}

export type EditableProfile = BiztechProfile & PrivateProfileFields;

interface NFCProfilePageProps {
  profileData: EditableProfile;
  setProfileData: (data: EditableProfile) => void;
  onFinishEdit?: () => void;
}

export const EditProfileForm: React.FC<NFCProfilePageProps> = ({
  profileData,
  setProfileData,
  onFinishEdit,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const form = useForm<ProfileFormSchema>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      description: "",
      hobby1: "",
      hobby2: "",
      funQuestion1: "",
      funQuestion2: "",
      linkedIn: "",
      profilePictureURL: "",
      additionalLink: "",
      ...profileData,
      phoneNumber: profileData.phoneNumber ?? "",
      allowSmsNotifications: profileData.allowSmsNotifications ?? false,
      viewableMap: normalizeViewableMap(profileData.viewableMap),
    },
    mode: "onChange",
  });

  const handleSubmit = async (data: ProfileFormSchema) => {
    try {
      setIsSubmitting(true);
      const { phoneNumber, allowSmsNotifications, ...profileValues } = data;
      const phoneChanged = form.getFieldState("phoneNumber").isDirty;
      const resumeUpload = resumeFile
        ? await stageProfileResume(resumeFile)
        : undefined;
      const response = await fetchBackend({
        endpoint: "/profiles/user/",
        method: "PATCH",
        data: {
          ...profileValues,
          ...(phoneChanged && {
            phoneNumber: normalizePhoneNumber(phoneNumber) || null,
          }),
          ...((phoneChanged ||
            form.getFieldState("allowSmsNotifications").isDirty) && {
            allowSmsNotifications,
          }),
          ...(resumeUpload && { resumeUpload }),
        },
        authenticatedCall: true,
      });

      if (response) {
        toast({
          title: "Success",
          description: "Profile updated successfully!",
        });
        const updated = response.data?.Attributes;
        setProfileData({
          ...profileData,
          ...profileValues,
          phoneNumber:
            updated?.phoneNumber === undefined
              ? profileData.phoneNumber
              : updated.phoneNumber,
          allowSmsNotifications:
            updated?.allowSmsNotifications ?? profileData.allowSmsNotifications,
          ...(response.resume && {
            resume: response.resume,
            resumeURL: response.resumeURL,
          }),
        });
        void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
        if (onFinishEdit) onFinishEdit();
      }
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex text-white font-satoshi">
      <div className="flex-1 max-w-3xl mx-auto w-full px-4">
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-8 bg-bt-blue-300/20 rounded-lg p-6 shadow-[inset_0_0_26.59px_rgba(255,255,255,0.1)] border-bt-blue-200 border"
        >
          <div className="space-y-6">
            <h3 className="font-semibold text-white">Edit Profile</h3>

            <Separator />
            <div className="min-h-[112px]">
              <FormTextarea
                name="description"
                label="Description"
                placeholder="Tell us about yourself..."
                control={form.control}
                required
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FormInput
                name="hobby1"
                label="Hobby 1"
                placeholder="Your first hobby"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <FormInput
                name="hobby2"
                label="Hobby 2"
                placeholder="Your second hobby"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <FormInput
                name="funQuestion1"
                label="Fun Question 1"
                placeholder="Share something fun about yourself"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <FormInput
                name="funQuestion2"
                label="Fun Question 2"
                placeholder="Another fun fact"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <FormInput
                name="linkedIn"
                label="LinkedIn URL"
                placeholder="https://linkedin.com/in/yourprofile"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <FormInput
                name="additionalLink"
                label="Additional Link"
                placeholder="https://yourwebsite.com"
                control={form.control}
                inputClassName="w-full truncate [&::placeholder]:text-sm"
              />

              <ProfileResumeField
                file={resumeFile}
                onFileChange={setResumeFile}
                savedResume={profileData.resume}
                resumeURL={profileData.resumeURL}
                disabled={isSubmitting}
              />

              <ProfilePhotoUploader
                value={form.watch("profilePictureURL")}
                onChange={(url) =>
                  form.setValue("profilePictureURL", url, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                label="Profile Photo"
                maxSizeMB={5}
              />
            </div>

            <ProfileContactFields
              phoneNumber={form.watch("phoneNumber")}
              allowSmsNotifications={form.watch("allowSmsNotifications")}
              onPhoneChange={(value) =>
                form.setValue("phoneNumber", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              onSmsChange={(value) =>
                form.setValue("allowSmsNotifications", value, {
                  shouldDirty: true,
                })
              }
              phoneError={form.formState.errors.phoneNumber?.message}
              inputClassName="h-10 w-full rounded-md border border-bt-blue-100 bg-bt-blue-300/50 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bt-blue-100"
            />

            <div className="space-y-6">
              <h4 className="font-semibold text-white mt-12">
                Privacy Settings
              </h4>
              <div className="space-y-3 border border-bt-blue-100 rounded-md p-4">
                <p className="text-sm text-white mb-4">
                  Choose what information is visible on your profile:
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {(
                    [
                      { key: "description", label: "Description" },
                      { key: "hobby1", label: "Hobby 1" },
                      { key: "hobby2", label: "Hobby 2" },
                      { key: "funQuestion1", label: "Fun Question 1" },
                      { key: "funQuestion2", label: "Fun Question 2" },
                      { key: "linkedIn", label: "LinkedIn" },
                      { key: "additionalLink", label: "Additional Link" },
                      { key: "resumeURL", label: "Résumé" },
                      { key: "profilePictureURL", label: "Profile Picture" },
                    ] as const
                  ).map(({ key, label }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4 min-w-0"
                    >
                      <label
                        className="text-sm text-bt-blue-0 truncate"
                        htmlFor={`viewableMap.${key}`}
                      >
                        {label}
                      </label>
                      <input
                        id={`viewableMap.${key}`}
                        type="checkbox"
                        {...form.register(`viewableMap.${key}` as const)}
                        checked={!!form.watch(`viewableMap.${key}` as const)}
                        className="rounded flex-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 flex-wrap sm:flex-nowrap">
              <Button variant="green" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
