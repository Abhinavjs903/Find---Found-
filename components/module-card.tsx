"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Compass, Fingerprint } from "lucide-react";

type ModuleCardProps = {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  status: string;
  accent: "blue" | "green";
  features: readonly string[];
};

export function ModuleCard(props: ModuleCardProps) {
  const isBlue = props.accent === "blue";
  const Icon = isBlue ? Fingerprint : Compass;

  return (
    <article className="group flex h-full flex-col rounded-[26px] border border-[#e6e8ee] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#cbd5e1] hover:shadow-xl sm:p-7">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-[0.18em] text-[#8992a4]">
          MODULE {props.number}
        </span>
        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${isBlue ? "bg-[#edf2ff] text-[#315efb]" : "bg-[#eaf8f1] text-[#16845c]"}`}>
          {props.status}
        </span>
      </div>

      <div className={`mt-8 flex h-14 w-14 items-center justify-center rounded-2xl ${isBlue ? "bg-[#edf2ff] text-[#315efb]" : "bg-[#eaf8f1] text-[#16845c]"}`}>
        <Icon size={27} strokeWidth={1.8} />
      </div>

      <p className="mt-6 text-[10px] font-bold tracking-[0.2em] text-[#8992a4]">
        {props.eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#101b33] sm:text-[27px]">
        {props.title}
      </h2>
      <p className="mt-3 min-h-[76px] text-sm leading-6 text-[#667085]">
        {props.description}
      </p>

      <ul className="mt-6 space-y-3 border-t border-[#eef0f4] pt-6">
        {props.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-[#475467]">
            <Check size={16} className={`mt-0.5 shrink-0 ${isBlue ? "text-[#315efb]" : "text-[#16845c]"}`} />
            {feature}
          </li>
        ))}
      </ul>

      <Link
        href={props.href}
        className={`mt-8 inline-flex w-fit items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${isBlue ? "bg-[#315efb] text-white hover:bg-[#244bd5]" : "bg-[#101b33] text-white hover:bg-[#1c2c4e]"}`}
      >
        Open workspace <ArrowUpRight size={16} />
      </Link>
    </article>
  );
}
