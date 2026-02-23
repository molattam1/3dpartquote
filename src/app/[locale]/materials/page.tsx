"use client";

import { useTranslations } from "next-intl";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";
import { CheckCircle2, AlertCircle } from "lucide-react";

type MaterialItem = {
  name: string;
  tagline: string;
  description: string;
  printTemp: string;
  heatResistance: string;
  strength: string;
  shrinkage: string;
  finish: string;
  difficulty: string;
  useCases: string[];
  limitations: string[];
  color: string;
};

type DesignGuideItem = {
  title: string;
  description: string;
};

export default function MaterialsPage() {
  const t = useTranslations("materials");

  const items = t.raw("items") as MaterialItem[];
  const guideItems = t.raw("designGuidelines.items") as DesignGuideItem[];

  const comparisonRows = [
    { key: "printTemp", label: t("comparison.printTemp") },
    { key: "heatResistance", label: t("comparison.heatResistance") },
    { key: "strength", label: t("comparison.strength") },
    { key: "shrinkage", label: t("comparison.shrinkage") },
    { key: "finish", label: t("comparison.finish") },
    { key: "difficulty", label: t("comparison.difficulty") },
  ] as { key: keyof MaterialItem; label: string }[];

  return (
    <main className="min-h-screen bg-[#030303] pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-6">
        {/* Hero */}
        <FadeIn>
          <div className="text-center mb-16">
            <span className="label-caps text-[#4A4A4A] mb-4 block">
              {t("badge")}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] tracking-[-0.03em] mb-4">
              {t("title")}
            </h1>
            <p className="text-[#909090] text-base leading-relaxed max-w-2xl mx-auto">
              {t("subtitle")}
            </p>
          </div>
        </FadeIn>

        {/* Comparison Table */}
        <FadeIn delay={0.1}>
          <div className="mb-16">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("comparison.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("comparison.subtitle")}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#1E1E1E]">
                    <th className="text-start py-3 px-4 text-xs font-semibold text-[#4A4A4A] uppercase tracking-widest w-32">
                      {t("comparison.property")}
                    </th>
                    {items.map((mat) => (
                      <th
                        key={mat.name}
                        className="py-3 px-4 text-center text-sm font-bold text-[#EFEFEF]"
                      >
                        {mat.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, rowIndex) => (
                    <tr
                      key={row.key}
                      className={`border-b border-[#1E1E1E] ${
                        rowIndex % 2 === 0 ? "bg-[#080808]" : "bg-[#0A0A0A]"
                      }`}
                    >
                      <td className="py-3 px-4 text-xs text-[#4A4A4A] uppercase tracking-wider">
                        {row.label}
                      </td>
                      {items.map((mat) => (
                        <td
                          key={mat.name}
                          className="py-3 px-4 text-center text-sm text-[#909090] mono-data"
                        >
                          {mat[row.key] as string}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </FadeIn>

        {/* Material Cards */}
        <div className="space-y-8 mb-16">
          {items.map((mat, index) => (
            <FadeIn key={mat.name} delay={0.1 + index * 0.05}>
              <div
                id={mat.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}
                className="bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px] p-6 hover:border-[#2A2A2A] transition-colors duration-150"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-10 h-10 rounded-[4px] border border-[#2A2A2A] flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: mat.color }}
                  />
                  <div>
                    <h3 className="text-lg font-bold text-[#EFEFEF] tracking-[-0.02em]">
                      {mat.name}
                    </h3>
                    <p className="text-[#4A4A4A] text-xs mt-0.5">
                      {mat.tagline}
                    </p>
                  </div>
                </div>

                <p className="text-[#909090] text-sm leading-relaxed mb-5">
                  {mat.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Use Cases */}
                  <div>
                    <p className="text-xs font-semibold text-[#EFEFEF] uppercase tracking-widest mb-2">
                      {t("useCases")}
                    </p>
                    <ul className="space-y-1.5">
                      {mat.useCases.map((uc, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-[#909090]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#404040] mt-0.5 flex-shrink-0" />
                          {uc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Limitations */}
                  <div>
                    <p className="text-xs font-semibold text-[#EFEFEF] uppercase tracking-widest mb-2">
                      {t("limitations")}
                    </p>
                    <ul className="space-y-1.5">
                      {mat.limitations.map((lim, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-[#909090]"
                        >
                          <AlertCircle className="w-3.5 h-3.5 text-[#2A2A2A] mt-0.5 flex-shrink-0" />
                          {lim}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Design Guidelines */}
        <FadeIn delay={0.2}>
          <div className="mb-16">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("designGuidelines.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("designGuidelines.subtitle")}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guideItems.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#0E0E0E] border border-[#1E1E1E] rounded-[6px] p-5"
                >
                  <h3 className="text-sm font-semibold text-[#EFEFEF] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[#909090] text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Internal link to blog */}
        <FadeIn delay={0.22}>
          <div className="mb-8 p-5 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px] flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="label-caps text-[#4A4A4A] mb-1">{t("blog.label")}</p>
              <p className="text-[#EFEFEF] text-sm font-medium">{t("blog.title")}</p>
            </div>
            <LocaleLink
              href="/blog/pla-vs-abs-vs-petg"
              className="flex-shrink-0 inline-flex items-center px-4 py-2 text-xs font-medium rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
            >
              {t("blog.readMore")}
            </LocaleLink>
          </div>
        </FadeIn>

        {/* CTA */}
        <FadeIn delay={0.25}>
          <div className="text-center p-8 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px]">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("cta.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("cta.description")}
            </p>
            <LocaleLink
              href="/quote"
              className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-[4px] bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] transition-all duration-150"
            >
              {t("cta.button")}
            </LocaleLink>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
