import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/lib/markets";
import { LandingRoute, landingMetadata } from "../landing-route";
import "../landing.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return isLocale(locale) ? landingMetadata(locale) : {};
}

export default async function LocaleHome({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ c?: string | string[] }> }) {
  const { locale } = await params;
  // ?c=BE on /nl or /fr: the page and its checkout open with Belgium as the delivery country (ads aimed at Belgium).
  const { c } = await searchParams;
  if (!isLocale(locale)) notFound();
  if (locale === "pt") redirect("/?lang=pt");
  // Spain (10/12/2026): the Christmas Trilogia is sold there too, at its own prices (see market-pricing.ts); /es is its
  // page (the XMAS2 ES ads link to it). It used to redirect to the Black Friday box.
  return <LandingRoute locale={locale} wantedCountry={typeof c === "string" ? c : null} />;
}
