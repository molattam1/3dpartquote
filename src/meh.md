 install GA4 tracking in every bit that matters in my website heres my tag


  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-0C2J1H0N91"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-0C2J1H0N91');
  </script>


● I'll install GA4 tracking with the base tag and custom event tracking for key user interactions. Let
   me first check the layout structure.

● Searched for 1 pattern, read 2 files (ctrl+o to expand)

● Now let me check the key interaction points for tracking.

● Searched for 3 patterns, read 3 files (ctrl+o to expand)

● Now I'll create the GA4 tracking system. Let me create the utility file and component, then
  integrate tracking into key interaction points.

● Write(src/lib/analytics.ts)
  ⎿  Wrote 255 lines to src/lib/analytics.ts
       1 // Google Analytics 4 Tracking Utility
       2 // Measurement ID: G-0C2J1H0N91
       3
       4 export const GA_MEASUREMENT_ID = "G-0C2J1H0N91";
       5
       6 // Type definitions for gtag
       7 declare global {
       8   interface Window {
       9     gtag: (
      10       command: "config" | "event" | "js" | "set",
     … +245 lines (ctrl+o to expand)

● Write(src/components/analytics/GoogleAnalytics.tsx)
  ⎿  Wrote 51 lines to src/components/analytics/GoogleAnalytics.tsx
       1 "use client";
       2
       3 import Script from "next/script";
       4 import { usePathname, useSearchParams } from "next/navigation";
       5 import { useEffect, Suspense } from "react";
       6 import { GA_MEASUREMENT_ID, trackPageView } from "@/lib/analytics";
       7
       8 function PageViewTracker() {
       9   const pathname = usePathname();
      10   const searchParams = useSearchParams();
     … +41 lines (ctrl+o to expand)

● Now let me add the GoogleAnalytics component to the layout.

● Update(src/app/[locale]/layout.tsx)
  ⎿  Added 1 line
       8  import { Footer } from "@/components/sections/footer";
       9  import { AuthProvider } from "@/components/providers/AuthProvider";
      10  import { CartProvider } from "@/components/providers/CartProvider";
      11 +import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
      12  import "../globals.css";
      13
      14  const geistSans = Geist({

● Update(src/app/[locale]/layout.tsx)
  ⎿  Added 1 line
      56        className={`${geistSans.variable} ${geistMono.variable}`}
      57      >
      58        <body className="flex flex-col min-h-screen">
      59 +        <GoogleAnalytics />
      60          <AuthProvider>
      61            <CartProvider>
      62              <NextIntlClientProvider messages={messages} locale={locale}>

● Now let me add tracking to the CartProvider for add/remove cart events.

● Update(src/components/providers/CartProvider.tsx)
  ⎿  Added 1 line
      1  "use client";
      2
      3  import * as React from "react";
      4 +import { trackAddToCart, trackRemoveFromCart } from "@/lib/analytics";
      5
      6  export interface CartItem {
      7    id: string;

● Update(src/components/providers/CartProvider.tsx)
  ⎿  Added 10 lines
      63    const addItem = React.useCallback((item: Omit<CartItem, "id">) => {
      64      const id = crypto.randomUUID();
      65      setItems((prev) => [...prev, { ...item, id }]);
      66 +
      67 +    // Track add to cart event
      68 +    trackAddToCart({
      69 +      item_id: item.fileId || id,
      70 +      item_name: item.fileName,
      71 +      price: item.unitPrice,
      72 +      quantity: item.quantity,
      73 +      item_category: "3D Print",
      74 +      item_variant: `${item.material} - ${item.color}`,
      75 +    });
      76    }, []);
      77
      78    const removeItem = React.useCallback((id: string) => {

● Update(src/components/providers/CartProvider.tsx)
  ⎿  Added 13 lines, removed 1 line
      76    }, []);
      77
      78    const removeItem = React.useCallback((id: string) => {
      79 -    setItems((prev) => prev.filter((item) => item.id !== id));
      79 +    setItems((prev) => {
      80 +      const itemToRemove = prev.find((item) => item.id === id);
      81 +      if (itemToRemove) {
      82 +        // Track remove from cart event
      83 +        trackRemoveFromCart({
      84 +          item_id: itemToRemove.fileId || itemToRemove.id,
      85 +          item_name: itemToRemove.fileName,
      86 +          price: itemToRemove.unitPrice,
      87 +          quantity: itemToRemove.quantity,
      88 +        });
      89 +      }
      90 +      return prev.filter((item) => item.id !== id);
      91 +    });
      92    }, []);
      93
      94    const updateQuantity = React.useCallback((id: string, quantity: number) => {

● Now let me add tracking to the quote page. Let me read more of it first.

● Read 1 file (ctrl+o to expand)

● Update(src/app/[locale]/quote/page.tsx)
  ⎿  Added 8 lines
      22  } from "lucide-react";
      23  import { LocaleLink } from "@/components/ui/LocaleLink";
      24  import { FadeIn } from "@/components/animations/FadeIn";
      25 +import {
      26 +  trackQuoteGenerated,
      27 +  trackQuoteSaved,
      28 +  trackFileUpload,
      29 +  trackMaterialSelect,
      30 +  trackColorSelect,
      31 +  trackSettingsChange,
      32 +} from "@/lib/analytics";
      33
      34  interface UserFile {
      35    id: string;

● Now add tracking when quote is generated (after setResult(data)).

● Update(src/app/[locale]/quote/page.tsx)
  ⎿  Added 12 lines
      577
      578        setResult(data);
      579
      580 +      // Track quote generated event
      581 +      trackQuoteGenerated({
      582 +        file_name: file?.name ?? selectedFileName ?? "Unknown",
      583 +        material: materialType,
      584 +        color: selectedColor,
      585 +        infill: infillDensity,
      586 +        layer_height: layerHeight,
      587 +        price: data.data.quoted_price_egp,
      588 +        print_time_hours: data.data.estimated_print_time_hours,
      589 +        has_supports: enableSupports,
      590 +      });
      591 +
      592        if (!session?.user) {
      593          setFreeQuoteUsed(true);
      594        }

● Now add tracking when quote is saved.

● Update(src/app/[locale]/quote/page.tsx)
  ⎿  Added 6 lines
      639        }
      640
      641        setIsSaved(true);
      642 +
      643 +      // Track quote saved event
      644 +      trackQuoteSaved({
      645 +        file_name: file?.name ?? selectedFileName ?? "Unknown",
      646 +        price: data.quoted_price_egp,
      647 +      });
      648      } catch (err) {
      649        setError(err instanceof Error ? err.message : t("errors.saveFailed"));
      650      } finally {

● Let me check the quote page for material and color selection handling.

● Searched for 1 pattern, read 1 file (ctrl+o to expand)

● Let me add tracking handlers for material and color selection.

● Update(src/app/[locale]/quote/page.tsx)
  ⎿  Added 20 lines, removed 5 lines
      837                    <QuoteSelect
      838                      label={t("settings.material")}
      839                      value={materialType}
      840 -                    onChange={setMaterialType}
      840 +                    onChange={(value) => {
      841 +                      setMaterialType(value);
      842 +                      trackMaterialSelect(value);
      843 +                    }}
      844                      options={MATERIALS}
      845                      unavailableText={t("settings.unavailable")}
      846                    />
     ...
      848                    <QuoteSlider
      849                      label={t("settings.infill")}
      850                      value={infillDensity}
      848 -                    onChange={setInfillDensity}
      851 +                    onChange={(value) => {
      852 +                      setInfillDensity(value);
      853 +                      trackSettingsChange("infill", value);
      854 +                    }}
      855                      min={0}
      856                      max={100}
      857                      step={5}
     ...
      861                    <QuoteSlider
      862                      label={t("settings.layerHeight")}
      863                      value={layerHeight}
      858 -                    onChange={setLayerHeight}
      864 +                    onChange={(value) => {
      865 +                      setLayerHeight(value);
      866 +                      trackSettingsChange("layer_height", value);
      867 +                    }}
      868                      min={0.05}
      869                      max={0.6}
      870                      step={0.05}
     ...
      874                    <QuoteToggle
      875                      label={t("settings.supports")}
      876                      checked={enableSupports}
      868 -                    onChange={setEnableSupports}
      877 +                    onChange={(value) => {
      878 +                      setEnableSupports(value);
      879 +                      trackSettingsChange("supports", value);
      880 +                    }}
      881                    />
      882
      883                    <ColorSelector
      884                      colors={COLORS}
      885                      selectedColor={selectedColor}
      874 -                    onSelect={setSelectedColor}
      886 +                    onSelect={(value) => {
      887 +                      setSelectedColor(value);
      888 +                      trackColorSelect(value);
      889 +                    }}
      890                      label={t("settings.color")}
      891                      selectedLabel={t("settings.selected")}
      892                    />

● Now let me add tracking to the files page.

● Read 1 file (ctrl+o to expand)

● Let me check the files page to add tracking there.

● Read 1 file (ctrl+o to expand)

● Update(src/app/[locale]/portal/files/page.tsx)
  ⎿  Added 1 line
       6  import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
       7  import { FilesGrid } from "@/components/portal/FilesGrid";
       8  import { FileUploader } from "@/components/portal/FileUploader";
       9 +import { trackFileUpload, trackFileDownload, trackFileDelete } from "@/lib/analytics"
         +;
      10
      11  interface FileItem {
      12    id: string;

● Update(src/app/[locale]/portal/files/page.tsx)
  ⎿  Added 11 lines
      60        throw new Error("Upload failed");
      61      }
      62
      63 +    // Track file upload events
      64 +    uploadedFiles.forEach((file) => {
      65 +      const format = file.name.split(".").pop()?.toLowerCase() || "unknown";
      66 +      trackFileUpload({
      67 +        file_name: file.name,
      68 +        file_size_mb: file.size / (1024 * 1024),
      69 +        file_format: format,
      70 +        upload_source: "files_page",
      71 +      });
      72 +    });
      73 +
      74      // Refresh file list
      75      await fetchFiles();
      76    };

● Update(src/app/[locale]/portal/files/page.tsx)
  ⎿  Added 16 lines
      78    const handleDelete = async (id: string) => {
      79      if (!confirm(t("confirmDelete"))) return;
      80
      81 +    const fileToDelete = files.find((f) => f.id === id);
      82 +
      83      try {
      84        const response = await fetch(`/api/files/${id}`, {
      85          method: "DELETE",
      86        });
      87
      88        if (response.ok) {
      89 +        // Track file delete event
      90 +        if (fileToDelete) {
      91 +          trackFileDelete({
      92 +            file_id: id,
      93 +            file_name: fileToDelete.originalName,
      94 +          });
      95 +        }
      96          setFiles((prev) => prev.filter((file) => file.id !== id));
      97        }
      98      } catch (error) {
     ...
      101    };
      102
      103    const handleDownload = (id: string) => {
      104 +    const file = files.find((f) => f.id === id);
      105 +    if (file) {
      106 +      trackFileDownload({
      107 +        file_id: id,
      108 +        file_name: file.originalName,
      109 +      });
      110 +    }
      111      window.open(`/api/files/${id}/download`, "_blank");
      112    };
      113

● Now let me add tracking to sign in and sign up pages.

● Searched for 1 pattern, read 3 files (ctrl+o to expand)

● Update(src/components/auth/SignInForm.tsx)
  ⎿  Added 1 line, removed 1 line
      14  } from "@/components/ui/card";
      15  import { LocaleLink } from "@/components/ui/LocaleLink";
      16  import { Github } from "lucide-react";
      17 -
      17  import { useLocale } from "next-intl";
      18 +import { trackLogin } from "@/lib/analytics";
      19
      20  export function SignInForm() {
      21    const locale = useLocale(); // Get the current locale dynamically

● Update(src/components/auth/SignInForm.tsx)
  ⎿  Added 1 line
      56        if (result?.error) {
      57          setFormError("Invalid email or password");
      58        } else {
      59 +        trackLogin("email");
      60          router.push(callbackUrl);
      61          router.refresh();
      62        }

● Update(src/components/auth/SignInForm.tsx)
  ⎿  Added 1 line
      69
      70    const handleOAuthSignIn = async (provider: string) => {
      71      setIsLoading(true);
      72 +    trackLogin(provider);
      73      await signIn(provider, { callbackUrl });
      74    };
      75

● Now the SignUpForm.

● Update(src/components/auth/SignUpForm.tsx)
  ⎿  Added 1 line, removed 1 line
      14  } from "@/components/ui/card";
      15  import { LocaleLink } from "@/components/ui/LocaleLink";
      16  import { Github } from "lucide-react";
      17 -
      17  import { useLocale } from "next-intl";
      18 +import { trackSignUp, trackLogin } from "@/lib/analytics";
      19
      20  export function SignUpForm() {
      21    const router = useRouter();
  ⎿  You've hit your limit · resets 9am (Africa/Cairo)

✻ Sautéed for 4m 55s

──────────────────────────────────────────────────────────────────────────────────────────────────────
❯ 
──────────────────────────────────────────────────────────────────────────────────────────────────────
  ⏵⏵ accept edits on (shift+tab to cycle) · 47 files +3414 -331
