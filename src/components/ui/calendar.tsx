"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { cn } from "@/lib/utils"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col space-y-4",
        month: "space-y-4",
        month_caption: "flex items-center justify-between px-1",
        caption_label: "text-sm font-medium",
        nav: "flex items-center gap-1",
        button_previous: "inline-flex items-center justify-center h-7 w-7 bg-transparent border border-gray-200 rounded-md hover:bg-gray-100 disabled:opacity-50",
        button_next: "inline-flex items-center justify-center h-7 w-7 bg-transparent border border-gray-200 rounded-md hover:bg-gray-100 disabled:opacity-50",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "text-gray-500 w-9 font-normal text-[0.8rem] text-center",
        week: "flex w-full mt-2",
        day: "h-9 w-9 text-center text-sm p-0",
        day_button: "h-9 w-9 p-0 font-normal hover:bg-gray-100 rounded-md inline-flex items-center justify-center",
        selected: "bg-blue-600 text-white hover:bg-blue-600 hover:text-white rounded-md",
        today: "bg-gray-100 rounded-md",
        outside: "text-gray-400 opacity-50",
        disabled: "text-gray-400 opacity-50",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          if (orientation === "left") {
            return <ChevronLeft className="h-4 w-4" />
          }
          return <ChevronRight className="h-4 w-4" />
        },
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
