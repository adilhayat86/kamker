import type { MetadataRoute } from "next";

import {
  categories,
  categorySlug,
  parentCategories,
} from "@/lib/marketplace-data";
import { seoLandingPages } from "@/lib/seo-landing-pages";
import { workerGuides } from "@/lib/worker-guides";
import { buildProfileSlug } from "@/lib/slug";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kamker.com";
const MAX_DYNAMIC_ENTRIES = 5000;

function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}

async function getProfessionalRoutes() {
  if (!isSupabaseConfigured || !supabase) {
    return [] as string[];
  }

  const { data, error } = await supabase
    .from("professionals")
    .select("id, full_name")
    .eq("is_active", true)
    .or("is_banned.eq.false,is_banned.is.null")
    .limit(MAX_DYNAMIC_ENTRIES);

  if (error || !data) {
    return [] as string[];
  }

  return data.map((row) => `/professionals/${buildProfileSlug(row.full_name, row.id)}`);
}

async function getCompanyRoutes() {
  if (!isSupabaseConfigured || !supabase) {
    return [] as string[];
  }

  const { data, error } = await supabase
    .from("companies")
    .select("id")
    .eq("verification_status", "verified")
    .limit(MAX_DYNAMIC_ENTRIES);

  if (error || !data) {
    return [] as string[];
  }

  return data.map((row) => `/companies/${row.id}`);
}

async function getCompanyListingRoutes() {
  if (!isSupabaseConfigured || !supabase) {
    return [] as string[];
  }

  const { data, error } = await supabase
    .from("company_listings")
    .select("id, title, companies!inner(verification_status)")
    .eq("status", "approved")
    .eq("companies.verification_status", "verified")
    .limit(MAX_DYNAMIC_ENTRIES);

  if (error || !data) {
    return [] as string[];
  }

  return data.map((row) => `/company-listings/${buildProfileSlug(row.title, row.id)}`);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "/",
    "/about",
    "/worker-guides",
    "/categories",
    "/professionals",
    "/register",
    "/register/professional",
    // /register/company and /send-requirement need a signed-in account and redirect
    // visitors to /login, so they are left out of the sitemap and marked noindex.
    "/contact",
    "/privacy",
    "/terms",
    "/account-deletion",
  ];
  const categoryRoutes = [...parentCategories, ...categories].map(
    (category) => `/categories/${categorySlug(category.name)}`,
  );
  const seoRoutes = seoLandingPages.map((page) => `/${page.slug}`);
  const [professionalRoutes, companyRoutes, companyListingRoutes] = await Promise.all([
    getProfessionalRoutes(),
    getCompanyRoutes(),
    getCompanyListingRoutes(),
  ]);

  const routes = new Set([
    ...staticRoutes,
    ...categoryRoutes,
    ...seoRoutes,
    ...workerGuides.map((guide) => `/worker-guides/${guide.slug}`),
    ...professionalRoutes,
    ...companyRoutes,
    ...companyListingRoutes,
  ]);

  // No reliable page-update timestamp is available here. Omit lastmod rather
  // than telling crawlers that every page changed whenever this route runs.
  return Array.from(routes, (route) => ({
    url: absoluteUrl(route),
  }));
}
