import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BadgeCheck, Crown, MapPin, MessageCircle, Phone, Send, Star } from "lucide-react";

import { ContactActionButton } from "@/components/contact-action-button";
import { PageNavigation } from "@/components/page-navigation";
import { ProfilePhotoViewer } from "@/components/profile-photo-viewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trackedContactHref } from "@/lib/contact-tracking";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { recentProfessionals } from "@/lib/marketplace-data";
import { whatsappHref as buildWhatsappHref } from "@/lib/phone";
import {
  getLocalProfessionalRecordById,
  localRecordToProfessional,
} from "@/lib/local-demo-store";
import { getSessionProfessional } from "@/lib/auth";
import { buildProfileSlug, extractIdFromSlug } from "@/lib/slug";
import { clampText, defaultOgImage } from "@/lib/seo";

type ProfessionalProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

type DbProfessional = {
  id: string;
  full_name: string;
  phone_number: string | null;
  whatsapp_number: string | null;
  area: string | null;
  gender: string | null;
  age: number | null;
  availability: string | null;
  years_experience: number | null;
  experience: string | null;
  expected_rate: string | null;
  tagline: string | null;
  short_bio: string | null;
  profile_photo_url: string | null;
  is_cnic_verified: boolean;
  is_phone_verified: boolean;
  rating: number | null;
  cities: { name: string } | null;
  categories: { name: string } | null;
};

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

async function getDbProfessional(id: string) {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("professionals")
    .select(
      "id, full_name, phone_number, whatsapp_number, area, gender, age, availability, years_experience, experience, expected_rate, tagline, short_bio, profile_photo_url, is_cnic_verified, is_phone_verified, rating, cities(name), categories(name)",
    )
    .eq("id", id)
    .eq("is_active", true)
    .or("is_banned.eq.false,is_banned.is.null")
    .maybeSingle();

  if (error) {
    console.error("Failed to load professional profile", error);
    return null;
  }

  return data as DbProfessional | null;
}

export async function generateMetadata({ params }: ProfessionalProfilePageProps) {
  const { id: rawParam } = await params;
  const id = extractIdFromSlug(rawParam);
  const canUseDemoProfiles = !isSupabaseConfigured || !supabase;
  const dbProfessional = await getDbProfessional(id);
  const localProfessional = dbProfessional || !canUseDemoProfiles
    ? null
    : await getLocalProfessionalRecordById(id);
  const demoProfessional = localProfessional
    ? localRecordToProfessional(localProfessional)
    : canUseDemoProfiles
      ? recentProfessionals.find((item) => item.id === id)
      : null;
  const rawName = dbProfessional?.full_name ?? demoProfessional?.name;
  // Names are user-entered and some contain long text, so keep titles readable in search results.
  const name = rawName ? clampText(rawName, 32) : undefined;
  const role = dbProfessional?.categories?.name ?? demoProfessional?.role ?? "Professional";
  const city = dbProfessional?.cities?.name ?? demoProfessional?.city ?? "Pakistan";
  const title = name ? `${name} | ${role} in ${city} | Kamker` : "Professional Profile | Kamker";
  const description = name
    ? clampText(`${name}, ${role} in ${city}. See services, experience and availability on Kamker, then contact them directly.`, 158)
    : "Browse worker profiles by profession and city on Kamker.";
  const canonicalPath = dbProfessional
    ? `/professionals/${buildProfileSlug(dbProfessional.full_name, dbProfessional.id)}`
    : `/professionals/${rawParam}`;
  const image = dbProfessional?.profile_photo_url || undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: "profile",
      images: image ? [{ url: image }] : [defaultOgImage],
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : [defaultOgImage.url],
    },
  };
}

export default async function ProfessionalProfilePage({
  params,
}: ProfessionalProfilePageProps) {
  const { id: rawParam } = await params;
  const id = extractIdFromSlug(rawParam);
  const canUseDemoProfiles = !isSupabaseConfigured || !supabase;
  const dbProfessional = await getDbProfessional(id);
  const localProfessional = dbProfessional || !canUseDemoProfiles
    ? null
    : await getLocalProfessionalRecordById(id);
  const sessionProfessional = await getSessionProfessional();
  const isOwnProfile = sessionProfessional?.id === id;
  const demoProfessional = localProfessional
    ? localRecordToProfessional(localProfessional)
    : canUseDemoProfiles
      ? recentProfessionals.find((item) => item.id === id)
      : null;

  if (!dbProfessional && !demoProfessional) {
    notFound();
  }

  if (dbProfessional) {
    const canonicalSlug = buildProfileSlug(dbProfessional.full_name, dbProfessional.id);
    if (rawParam !== canonicalSlug) {
      permanentRedirect(`/professionals/${canonicalSlug}`);
    }

    const whatsappNumber = dbProfessional.whatsapp_number ?? dbProfessional.phone_number;
    const whatsappLink = buildWhatsappHref(whatsappNumber);
    const phoneLink = dbProfessional.phone_number ? `tel:${dbProfessional.phone_number}` : null;
    const profilePath = `/professionals/${canonicalSlug}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: dbProfessional.full_name,
      jobTitle: dbProfessional.categories?.name ?? "Professional",
      description:
        dbProfessional.short_bio ??
        dbProfessional.tagline ??
        `${dbProfessional.categories?.name ?? "Professional"} in ${dbProfessional.cities?.name ?? "Pakistan"}`,
      image: dbProfessional.profile_photo_url || undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: dbProfessional.cities?.name ?? "Pakistan",
        addressCountry: "PK",
      },
      makesOffer: {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: dbProfessional.categories?.name ?? "Professional Service",
          areaServed: dbProfessional.cities?.name ?? "Pakistan",
        },
        priceCurrency: "PKR",
        price: dbProfessional.expected_rate ?? undefined,
      },
      ...(dbProfessional.rating
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: dbProfessional.rating,
              reviewCount: 1,
            },
          }
        : {}),
    };
    const trackedPhoneLink = trackedContactHref({
      href: phoneLink,
      eventType: "call_click",
      targetType: "professional",
      targetId: dbProfessional.id,
      path: profilePath,
      category: dbProfessional.categories?.name ?? "Professional",
      city: dbProfessional.cities?.name ?? "Pakistan",
    });
    const trackedWhatsappLink = trackedContactHref({
      href: whatsappLink,
      eventType: "whatsapp_click",
      targetType: "professional",
      targetId: dbProfessional.id,
      path: profilePath,
      category: dbProfessional.categories?.name ?? "Professional",
      city: dbProfessional.cities?.name ?? "Pakistan",
    });

    return (
      <main className="min-h-screen bg-background px-4 py-8 pb-24 sm:px-6 sm:pb-8 lg:px-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <section className="mx-auto max-w-3xl">
          <PageNavigation backHref="/professionals" backLabel="Professionals" />
          <Card className="mt-6 bg-white shadow-sm">
            <CardContent className="p-5">
              <div className="flex flex-col gap-5 sm:flex-row">
                <ProfilePhotoViewer
                  src={dbProfessional.profile_photo_url || "/kamker-professionals.png"}
                  alt={`${dbProfessional.full_name} profile photo`}
                  priority
                />
                <div className="flex-1">
                  <Badge className="gap-1 bg-primary text-primary-foreground">
                    <BadgeCheck className="size-3" aria-hidden="true" />
                    {dbProfessional.is_phone_verified ? "Phone Verified" : "New Professional"}
                  </Badge>
                  <Badge variant="outline" className="ml-2">
                    {dbProfessional.is_cnic_verified ? "CNIC Verified" : "CNIC Pending"}
                  </Badge>
                  <h1 className="mt-3 text-3xl font-bold tracking-normal">
                    {dbProfessional.full_name}
                  </h1>
                  <p className="mt-1 text-lg font-semibold text-primary">
                    {dbProfessional.categories?.name ?? "Professional"}
                  </p>
                  <p className="mt-1 max-w-md truncate text-base font-medium">
                    {dbProfessional.tagline ?? "Trusted local professional"}
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                    {dbProfessional.cities?.name ?? "Pakistan"}{dbProfessional.area ? `, ${dbProfessional.area}` : ""}
                  </p>
                  {isOwnProfile ? (
                    <Button asChild className="mt-4 h-11">
                      <Link href="/account/featured">
                        <Crown className="size-4" aria-hidden="true" />
                        Get Featured
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Years Experience</p>
                  <p className="mt-1 font-semibold">
                    {dbProfessional.years_experience ?? "Will be updated soon"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Hourly Rate</p>
                  <p className="mt-1 font-semibold">
                    {dbProfessional.expected_rate ?? "Contact for rate"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Availability</p>
                  <p className="mt-1 font-semibold">
                    {dbProfessional.availability ?? "Ask professional"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Gender</p>
                  <p className="mt-1 font-semibold">
                    {dbProfessional.gender ?? "Not provided"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="mt-1 font-semibold">
                    {dbProfessional.age ? `Age ${dbProfessional.age}` : "Age not added"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="mt-1 flex items-center gap-1 font-semibold">
                    <Star className="size-4 fill-[#f6c343] text-[#f6c343]" aria-hidden="true" />
                    {dbProfessional.rating ?? 0} (new)
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Response time</p>
                  <p className="mt-1 font-semibold">Contact directly</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-sm text-muted-foreground">Bio</p>
                <p className="mt-2 leading-7">
                  {dbProfessional.short_bio ??
                    dbProfessional.experience ??
                    "This professional is new on Kamker."}
                </p>
              </div>

              <div className="mt-6 hidden gap-2 sm:grid sm:grid-cols-3">
                <ContactActionButton
                  href={trackedPhoneLink ?? phoneLink}
                  displayValue={dbProfessional.phone_number}
                  type="call"
                  className="h-12"
                  variant="outline"
                  disabledLabel="Number removed"
                />
                <ContactActionButton
                  href={trackedWhatsappLink}
                  displayValue={whatsappNumber}
                  type="whatsapp"
                  className="h-12 bg-[#25d366] text-white hover:bg-[#21bd5b]"
                />
                <Button asChild className="h-12">
                  <Link href="/send-requirement">
                    <Send aria-hidden="true" />
                    Send Requirement
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t bg-white/95 p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden">
          <Button asChild={Boolean(phoneLink)} variant="outline" className="h-12" disabled={!phoneLink}>
            {phoneLink ? (
              <a href={trackedPhoneLink ?? phoneLink}>
                <Phone aria-hidden="true" />
                Call
              </a>
            ) : (
              <span>
                <Phone aria-hidden="true" />
                Call
              </span>
            )}
          </Button>
          <Button asChild={Boolean(trackedWhatsappLink)} className="h-12 bg-[#25d366] px-2 text-white hover:bg-[#21bd5b]" disabled={!trackedWhatsappLink}>
            {trackedWhatsappLink ? (
            <a href={trackedWhatsappLink}>
              <MessageCircle aria-hidden="true" />
              WhatsApp
            </a>
            ) : (
              <span>
                <MessageCircle aria-hidden="true" />
                WhatsApp
              </span>
            )}
          </Button>
          <Button asChild className="h-12 px-2">
            <Link href="/send-requirement">
              <Send aria-hidden="true" />
              Send
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  const professional = demoProfessional!;
  const isOwnDemoProfile = sessionProfessional?.id === professional.id;

  return (
    <main className="min-h-screen bg-background px-4 py-8 pb-24 sm:px-6 sm:pb-8 lg:px-8">
      <section className="mx-auto max-w-3xl">
        <PageNavigation backHref="/professionals" backLabel="Professionals" />
        <Card className="mt-6 bg-white shadow-sm">
          <CardContent className="p-5">
            <div className="flex flex-col gap-5 sm:flex-row">
              <ProfilePhotoViewer
                src={professional.image}
                alt={`${professional.name} profile photo`}
                priority
              />
              <div className="flex-1">
                <Badge className="gap-1 bg-primary text-primary-foreground">
                  <BadgeCheck className="size-3" aria-hidden="true" />
                  Verified badge placeholder
                </Badge>
                <Badge variant="outline" className="ml-2">
                  CNIC Verification Badge
                </Badge>
                <h1 className="mt-3 text-3xl font-bold tracking-normal">
                  {professional.name}
                </h1>
                <p className="mt-1 text-lg font-semibold text-primary">
                  {professional.role}
                </p>
                <p className="mt-1 max-w-md truncate text-base font-medium">
                  {professional.tagline}
                </p>
                <p className="mt-3 flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                  {professional.city}, {professional.area}
                </p>
                {isOwnDemoProfile ? (
                  <Button asChild className="mt-4 h-11">
                    <Link href="/account/featured">
                      <Crown className="size-4" aria-hidden="true" />
                      Get Featured
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="mt-1 font-semibold">{professional.experience}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Hourly Rate</p>
                <p className="mt-1 font-semibold">{professional.rate}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Age</p>
                <p className="mt-1 font-semibold">
                  {professional.age ? `Age ${professional.age}` : "Age not added"}
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Rating</p>
                <p className="mt-1 flex items-center gap-1 font-semibold">
                  <Star className="size-4 fill-[#f6c343] text-[#f6c343]" aria-hidden="true" />
                  {professional.rating} ({professional.ratingCount})
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Response time</p>
                <p className="mt-1 font-semibold">{professional.responseTime}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm text-muted-foreground">Bio</p>
              <p className="mt-2 leading-7">{professional.bio}</p>
            </div>

            <div className="mt-6 hidden gap-2 sm:grid sm:grid-cols-3">
              <ContactActionButton
                href={professional.phone ? `tel:${professional.phone}` : null}
                displayValue={professional.phone}
                type="call"
                className="h-12"
                variant="outline"
              />
              <ContactActionButton
                href={buildWhatsappHref(professional.whatsapp)}
                displayValue={professional.whatsapp}
                type="whatsapp"
                className="h-12 bg-[#25d366] text-white hover:bg-[#21bd5b]"
              />
              <Button asChild className="h-12">
                <Link href="/send-requirement">
                  <Send aria-hidden="true" />
                  Send Requirement
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t bg-white/95 p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden">
        <Button asChild variant="outline" className="h-12">
          <a href={`tel:${professional.phone}`}>
            <Phone aria-hidden="true" />
            Call
          </a>
        </Button>
        <Button asChild className="h-12 bg-[#25d366] px-2 text-white hover:bg-[#21bd5b]">
          <a href={buildWhatsappHref(professional.whatsapp) ?? "#"}>
            <MessageCircle aria-hidden="true" />
            WhatsApp
          </a>
        </Button>
        <Button asChild className="h-12 px-2">
          <Link href="/send-requirement">
            <Send aria-hidden="true" />
            Send
          </Link>
        </Button>
      </div>
    </main>
  );
}
