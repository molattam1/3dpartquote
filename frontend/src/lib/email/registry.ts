// Index for transactional email templates. Each entry lives in its own file
// under ./templates/. Add a new template by creating a module there, then
// importing + adding it to TEMPLATE_REGISTRY below.

import type { TemplateDefinition, TemplateKey } from "./templates/_shared";
import { orderConfirmation } from "./templates/order-confirmation";
import { orderStatusUpdate } from "./templates/order-status-update";
import { welcome } from "./templates/welcome";
import { passwordReset } from "./templates/password-reset";
import { verificationCode } from "./templates/verification-code";
import { contactForm } from "./templates/contact-form";
import { cardInvoice } from "./templates/card-invoice";
import { adminNewOrder } from "./templates/admin-new-order";
import { adminNewUser } from "./templates/admin-new-user";

export type {
  TemplateKey,
  TemplateCategory,
  TemplateVariable,
  TemplateDefinition,
} from "./templates/_shared";

export const TEMPLATE_REGISTRY: Record<TemplateKey, TemplateDefinition> = {
  orderConfirmation,
  orderStatusUpdate,
  welcome,
  passwordReset,
  verificationCode,
  contactForm,
  cardInvoice,
  adminNewOrder,
  adminNewUser,
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATE_REGISTRY) as TemplateKey[];

export function isTemplateKey(key: string): key is TemplateKey {
  return key in TEMPLATE_REGISTRY;
}

/** Returns the sample data object built from a template's variable definitions. */
export function buildSampleData(key: TemplateKey): Record<string, unknown> {
  const def = TEMPLATE_REGISTRY[key];
  const out: Record<string, unknown> = {};
  for (const v of def.variables) out[v.name] = v.sample;
  return out;
}
