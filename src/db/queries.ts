import {
  seedBlogPosts,
  seedCaseStudies,
  seedProjects,
  seedServices,
} from "./seed-data";
import type {
  BlogPostRecord,
  CaseStudyRecord,
  EnquiryRecord,
  ProjectRecord,
  ServiceRecord,
} from "./schema";

const DEFAULT_DATE = new Date("2026-01-15T00:00:00.000Z");

const staticServices: ServiceRecord[] = seedServices.map((s, idx) => ({
  id: idx + 1,
  ...s,
  updatedAt: DEFAULT_DATE,
}));

const staticProjects: ProjectRecord[] = seedProjects.map((p, idx) => ({
  id: idx + 1,
  ...p,
  createdAt: DEFAULT_DATE,
  updatedAt: DEFAULT_DATE,
}));

const staticCaseStudies: CaseStudyRecord[] = seedCaseStudies.map((c, idx) => ({
  id: idx + 1,
  ...c,
  createdAt: DEFAULT_DATE,
}));

const staticBlogPosts: BlogPostRecord[] = seedBlogPosts.map((b, idx) => ({
  id: idx + 1,
  ...b,
  publishedAt: DEFAULT_DATE,
  createdAt: DEFAULT_DATE,
  updatedAt: DEFAULT_DATE,
}));

export async function getActiveServices(): Promise<ServiceRecord[]> {
  return staticServices
    .filter((s) => s.active)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export async function getAllServices(): Promise<ServiceRecord[]> {
  return [...staticServices].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export async function getServiceBySlug(slug: string): Promise<ServiceRecord | null> {
  return staticServices.find((s) => s.slug === slug) ?? null;
}

export async function getPublishedProjects(): Promise<ProjectRecord[]> {
  return staticProjects
    .filter((p) => p.published)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
}

export async function getAllProjects(): Promise<ProjectRecord[]> {
  return [...staticProjects];
}

export async function getProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  return staticProjects.find((p) => p.slug === slug) ?? null;
}

export async function getPublishedCaseStudies(): Promise<CaseStudyRecord[]> {
  return staticCaseStudies.filter((c) => c.published);
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudyRecord | null> {
  return staticCaseStudies.find((c) => c.slug === slug) ?? null;
}

export async function getPublishedBlogPosts(): Promise<BlogPostRecord[]> {
  return staticBlogPosts
    .filter((b) => b.published)
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.id - b.id);
}

export async function getAllBlogPosts(): Promise<BlogPostRecord[]> {
  return [...staticBlogPosts].sort(
    (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.id - b.id
  );
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostRecord | null> {
  return staticBlogPosts.find((b) => b.slug === slug) ?? null;
}

export async function getAllEnquiries(): Promise<EnquiryRecord[]> {
  return [];
}
