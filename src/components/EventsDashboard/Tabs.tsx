import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LucideIcon } from "lucide-react";

interface TabProps {
  tabs: { label: string; value: string; icon: LucideIcon }[];
  panels: { value: string; content: React.ReactNode }[];
}

export default function DynamicTabs({ tabs, panels }: TabProps) {
  return (
    <Tabs defaultValue={tabs[0].value}>
      <TabsList
        aria-label="Event data"
        className="flex h-auto w-full justify-between gap-1 rounded-none border-b border-bt-blue-300 bg-transparent p-0 sm:justify-start sm:gap-6"
      >
        {tabs.map(({ label, value, icon: Icon }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="-mb-px gap-2 rounded-none border-b-2 border-transparent px-0 py-3 text-xs font-semibold text-bt-blue-100 transition-colors hover:text-white data-[state=active]:border-bt-green-300 data-[state=active]:bg-transparent data-[state=active]:shadow-none sm:text-sm"
          >
            <Icon aria-hidden className="hidden h-4 w-4 sm:block" />
            {value === "dataTable" ? (
              <>
                <span className="sm:hidden">Data</span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels.map(({ value, content }) => (
        <TabsContent key={value} value={value} className="mt-4 min-w-0 sm:mt-6">
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
