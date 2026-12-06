"use client";

import * as React from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { getDateLocale } from "@/lib/utils";

type RenewalEntry = {
  subName: string;
  status: string;
  planPrice: number;
  currency: string;
};

type RenewalMap = Record<number, RenewalEntry[]>;

interface CalendarClientProps {
  renewalsByDay: RenewalMap;
  year: number;
  month: number;
}

export function CalendarClient({ renewalsByDay, year, month }: CalendarClientProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date(year, month, 0));
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
  const [dateLocale, setDateLocale] = React.useState("fr-FR");

  React.useEffect(() => {
    const updateLocale = () => setDateLocale(getDateLocale(document.documentElement.lang));
    updateLocale();
    window.addEventListener("subtrack:locale-change", updateLocale);
    return () => window.removeEventListener("subtrack:locale-change", updateLocale);
  }, []);

  const cYear = currentDate.getFullYear();
  const cMonth = currentDate.getMonth();
  const cFirstDay = new Date(cYear, cMonth, 1);
  const cDaysInMonth = new Date(cYear, cMonth + 1, 0).getDate();
  const startWeekday = cFirstDay.getDay();
  const offset = startWeekday === 0 ? 6 : startWeekday - 1;

  const prevMonth = () => {
    setCurrentDate(new Date(cYear, cMonth - 1, 1));
    setSelectedDay(null);
  };
  const nextMonth = () => {
    setCurrentDate(new Date(cYear, cMonth + 1, 1));
    setSelectedDay(null);
  };

  const monthLabel = currentDate.toLocaleDateString(dateLocale, {
    month: "long",
    year: "numeric",
  });
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(dateLocale, { weekday: "short" }).format(new Date(2024, 0, index + 1))
  );

  const isToday = (day: number) => {
    const t = new Date();
    return t.getFullYear() === cYear && t.getMonth() === cMonth && t.getDate() === day;
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-brand-green";
      case "PAUSED":
        return "bg-yellow-400";
      case "CANCELLED":
        return "bg-red-400";
      case "EXPIRED":
        return "bg-gray-400";
      default:
        return "bg-brand-text-muted";
    }
  };

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-white">Calendrier des échéances</h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Visualisez vos prochains renouvellements d&apos;abonnements
            </p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={prevMonth}
                  className="p-2 rounded-lg hover:bg-brand-border/50 text-brand-text transition-colors"
                  aria-label="Mois précédent"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-lg font-semibold text-white capitalize">{monthLabel}</h2>
                <button
                  onClick={nextMonth}
                  className="p-2 rounded-lg hover:bg-brand-border/50 text-brand-text transition-colors"
                  aria-label="Mois suivant"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-7 mb-2">
                {weekDays.map((d) => (
                  <div key={d} className="text-center text-xs font-medium text-brand-text-muted py-2">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: offset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: cDaysInMonth }, (_, i) => i + 1).map((day) => {
                  const dayRenewals = renewalsByDay[day] || [];
                  const hasRenewals = dayRenewals.length > 0;
                  return (
                    <div
                      key={day}
                      className={`relative min-h-[80px] rounded-lg border border-brand-border/50 p-2 cursor-pointer transition-all
                        ${selectedDay === day ? "border-brand-green bg-brand-green/5" : "hover:border-brand-green/30 hover:bg-brand-border/20"}
                        ${isToday(day) ? "ring-1 ring-brand-green/40" : ""}
                      `}
                      onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                    >
                      <span
                        className={`text-sm font-medium inline-flex items-center justify-center w-7 h-7 rounded-full
                          ${isToday(day) ? "bg-brand-green text-black" : "text-brand-text"}
                        `}
                      >
                        {day}
                      </span>
                      {hasRenewals && !selectedDay && (
                        <div className="flex gap-0.5 mt-1 flex-wrap">
                          {dayRenewals.map((r, i) => (
                            <span
                              key={i}
                              className={`block w-2 h-2 rounded-full ${statusColor(r.status)}`}
                              title={r.subName}
                            />
                          ))}
                        </div>
                      )}
                      {selectedDay === day && hasRenewals && (
                        <div className="mt-1 space-y-1">
                          {dayRenewals.map((r, i) => (
                            <div
                              key={i}
                              className="text-xs text-white bg-brand-dark/80 rounded px-1.5 py-0.5 truncate"
                            >
                              {r.subName}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </StaggerItem>
      </StaggerContainer>
    </PageTransition>
  );
}
