import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const names = new Intl.DisplayNames(["en"], { type: "region" });
const countries = getCountries()
  .map((country) => ({
    country,
    name: names.of(country) ?? country,
    prefix: "+" + getCountryCallingCode(country),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));

export type PhoneDraft = {
  country: CountryCode;
  national: string;
  value: string;
};

export function PhoneNumberField({
  value,
  draft,
  onEdit,
  ...input
}: Omit<ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string;
  draft?: PhoneDraft;
  onEdit: (draft: PhoneDraft) => void;
}) {
  const saved = parsePhoneNumberFromString(value);
  const current =
    draft?.value === value
      ? draft
      : {
          country: saved?.country ?? "CA",
          national:
            saved?.number.startsWith("+") && saved.country
              ? saved.nationalNumber
              : value,
        };
  function edit(country: CountryCode, national: string) {
    const trimmed = national.trim();
    const parsed = parsePhoneNumberFromString(trimmed, {
      defaultCountry: country,
      extract: false,
    });
    if (trimmed.startsWith("+") && parsed?.country) {
      onEdit({
        country: parsed.country,
        national: parsed.nationalNumber,
        value: parsed.number,
      });
      return;
    }
    const prefix = "+" + getCountryCallingCode(country);
    const number = trimmed.startsWith("+") ? trimmed : prefix + trimmed;
    onEdit({
      country,
      national,
      value: trimmed ? (parsed?.number ?? number) : "",
    });
  }
  return (
    <div className="flex items-center gap-2">
      <Select
        value={current.country}
        onValueChange={(country) =>
          edit(country as CountryCode, current.national)
        }
      >
        <SelectTrigger
          aria-label="Country calling code"
          className="h-11 w-auto shrink-0 gap-2 border-[#9ba5c3] bg-[#151925] text-[#f7f8ff] focus:ring-[#afbcff]"
        >
          <SelectValue>
            {current.country} +{getCountryCallingCode(current.country)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          showScrollButtons={false}
          className="max-h-[min(20rem,var(--radix-select-content-available-height))] max-w-[calc(100vw-2rem)] border-[#57617d] bg-[#10131d] text-[#f7f8ff]"
        >
          {countries.map(({ country, name, prefix }) => (
            <SelectItem
              key={country}
              value={country}
              textValue={name}
              className="focus:bg-[#262e47] focus:text-white"
            >
              {name} ({prefix})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        {...input}
        type="tel"
        autoComplete="tel-national"
        placeholder=" "
        value={current.national}
        onChange={(event) => edit(current.country, event.target.value)}
        style={{ minWidth: 0 }}
      />
    </div>
  );
}
