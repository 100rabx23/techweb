"use client";

import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "./EnquiryForm";

export function QuoteFormClient({
  serviceOptions,
}: {
  serviceOptions: { slug: string; title: string }[];
}) {
  const searchParams = useSearchParams();
  const service = searchParams.get("service") || "";
  const industry = searchParams.get("industry") || "";
  const subject = searchParams.get("subject") || "";

  return (
    <EnquiryForm
      type="quote"
      defaultServiceSlug={service}
      serviceOptions={serviceOptions}
      heading="Project Scope & Proposal Request"
      subheading={
        industry
          ? `Tailored proposal for ${industry}`
          : subject
          ? `Reference inquiry: ${subject}`
          : "Provide your project parameters below for an actionable technical estimate."
      }
    />
  );
}
