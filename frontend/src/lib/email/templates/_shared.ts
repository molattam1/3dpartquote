// Shared types, layout, styles, and sample data for transactional email
// templates. Each template module under this directory consumes these
// helpers and exports a single `TemplateDefinition`.

export type TemplateKey =
  | "orderConfirmation"
  | "orderStatusUpdate"
  | "welcome"
  | "passwordReset"
  | "verificationCode"
  | "contactForm"
  | "cardInvoice"
  | "adminNewOrder"
  | "adminNewUser";

export type TemplateCategory = "customer" | "admin" | "auth";

export interface TemplateVariable {
  name: string;
  label: string;
  sample: unknown;
  kind?: "string" | "number" | "array" | "object" | "boolean";
  description?: string;
}

export interface TemplateDefinition {
  key: TemplateKey;
  name: string;
  description: string;
  category: TemplateCategory;
  trigger: string;
  audience: string;
  callSites: string[];
  variables: TemplateVariable[];
  defaultSubject: string;
  defaultHtml: string;
  i18nNote?: string;
}

const BASE_STYLES = `
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #ededed; background-color: #09090b; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
  .wrapper { padding: 40px 20px; width: 100%; box-sizing: border-box; }
  .container { max-width: 560px; margin: 0 auto; background-color: #121212; border: 1px solid #27272a; border-radius: 12px; overflow: hidden; }
  .header { padding: 32px 32px 24px; text-align: center; }
  .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; color: #ffffff; }
  .content { padding: 0 32px 32px; }
  .footer { padding: 24px 32px; text-align: center; border-top: 1px solid #27272a; background-color: #0d0d0f; }
  .footer p { color: #71717a; font-size: 13px; margin: 0 0 6px 0; }
  .footer a { color: #a1a1aa; text-decoration: underline; }
  h2 { font-size: 20px; font-weight: 600; margin: 0 0 16px; color: #ffffff; letter-spacing: -0.3px; }
  h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #71717a; margin: 24px 0 12px; font-weight: 600; }
  p { color: #a1a1aa; font-size: 15px; margin: 0 0 16px; }
  strong { color: #ededed; font-weight: 600; }
  a { color: #ededed; }
  .button { display: inline-block; background-color: #ededed; color: #09090b !important; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px; text-decoration: none; text-align: center; margin: 8px 0 16px; transition: opacity 0.2s; }
  .info-box { background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px; margin-bottom: 24px; }
  .code-block { background-color: #09090b; border: 1px solid #27272a; border-radius: 8px; padding: 24px; text-align: center; font-size: 32px; font-weight: 700; letter-spacing: 12px; color: #ffffff; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; margin: 24px 0; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
  th { color: #71717a; font-weight: 500; text-align: left; padding: 12px 8px; border-bottom: 1px solid #27272a; }
  td { color: #d4d4d8; padding: 12px 8px; border-bottom: 1px solid #27272a; }
  .status { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; background-color: #27272a; color: #ededed; border: 1px solid #3f3f46; }
  .label-caps { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #71717a; letter-spacing: 0.06em; margin: 0 0 4px 0; }`;

export const DEFAULT_FOOTER = `        <p>&copy; {{currentYear}} thecybernav. All rights reserved.</p>
        <p>This is an automated message, please do not reply directly to this email.</p>`;

export const layout = (content: string, footer: string = DEFAULT_FOOTER) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${BASE_STYLES}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <h1>thecybernav</h1>
      </div>
      <div class="content">
${content}
      </div>
      <div class="footer">
${footer}
      </div>
    </div>
  </div>
</body>
</html>`;

export const SAMPLE_ITEMS_SIMPLE = [
  { name: "Linen Throw Blanket", quantity: 1, price: "1,200" },
  { name: "Ceramic Mug Set", quantity: 2, price: "450" },
];

export const SAMPLE_INVOICE_ITEMS = [
  {
    name: "Linen Throw Blanket",
    variantLabel: "Sand / Queen",
    quantity: 1,
    unitPrice: "1,200",
    totalPrice: "1,200",
  },
  {
    name: "Ceramic Mug Set",
    variantLabel: "Matte White",
    quantity: 2,
    unitPrice: "450",
    totalPrice: "900",
  },
];

export const SAMPLE_ADMIN_ORDER_ITEMS = [
  {
    name: "Linen Throw Blanket",
    variantLabel: "Sand / Queen",
    quantity: 1,
    price: "1,200",
  },
];
