"use client";

import { ChevronDown } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

const AccordionContext = createContext<{
  openItem: string | null;
  setOpenItem: (value: string | null) => void;
}>({
  openItem: null,
  setOpenItem: () => {},
});

interface AccordionProps {
  children: React.ReactNode;
}

export function Accordion({ children }: AccordionProps) {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <AccordionContext.Provider
      value={{
        openItem,
        setOpenItem,
      }}
    >
      <div className="space-y-4">{children}</div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
}

const ItemContext = createContext("");

export function AccordionItem({ value, children }: AccordionItemProps) {
  return (
    <ItemContext.Provider value={value}>
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        {children}
      </div>
    </ItemContext.Provider>
  );
}

interface AccordionTriggerProps {
  children: React.ReactNode;
}

export function AccordionTrigger({ children }: AccordionTriggerProps) {
  const value = useContext(ItemContext);

  const { openItem, setOpenItem } = useContext(AccordionContext);

  const open = openItem === value;

  return (
    <button
      onClick={() => setOpenItem(open ? null : value)}
      className="flex w-full items-center justify-between px-6 py-5 font-semibold hover:bg-slate-50 transition"
    >
      {children}

      <ChevronDown
        className={cn(
          "transition-transform duration-300",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

interface AccordionContentProps {
  children: React.ReactNode;
}

export function AccordionContent({ children }: AccordionContentProps) {
  const value = useContext(ItemContext);

  const { openItem } = useContext(AccordionContext);

  if (openItem !== value) return null;

  return (
    <div className="px-6 pb-6 text-slate-600 leading-7 animate-in fade-in">
      {children}
    </div>
  );
}
