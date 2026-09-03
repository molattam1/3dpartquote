"use client";

import { Link } from "@/lib/i18n/navigation";
import { ComponentProps } from "react";

type LocaleLinkProps = ComponentProps<typeof Link>;

export function LocaleLink(props: LocaleLinkProps) {
  return <Link {...props} />;
}
