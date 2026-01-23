import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale, Locale } from "./config";

const PAYLOAD_I18N_ENDPOINT =
  process.env.PAYLOAD_PUBLIC_URL + "/api/globals/i18n";

/**
 * Loads messages, attempting CMS first, then falling back to local JSON.
 */
async function loadMessages(locale: Locale) {
  const localeString = locale as string;
  let messages = {};

  // --- 1. TRY CMS FETCH ---
  try {
    console.log(
      `[i18n] Attempting to fetch translations for ${localeString} from CMS...`,
    );
    const res = await fetch(`${PAYLOAD_I18N_ENDPOINT}?locale=${localeString}`, {
      // Use no-cache for development, or a short revalidate time for production
      next: { revalidate: 3600, tags: [`i18n-${localeString}`] },
    });

    if (res.ok) {
      messages = await res.json();
      console.log(
        `[i18n] Successfully loaded translations from CMS for ${localeString}.`,
      );
      return messages;
    }

    // If the CMS endpoint returns a non-200 status (e.g., 404), throw an error
    // to trigger the catch block and attempt the local fallback.
    throw new Error(`CMS returned non-OK status: ${res.status}`);
  } catch (cmsError) {
    console.warn(
      `[i18n] CMS fetch failed for ${localeString}. Falling back to local file...`,
      cmsError,
    );

    // --- 2. FALLBACK TO LOCAL JSON ---
    try {
      // Dynamically import the local JSON file.
      // The path must be correct relative to where the code runs (often the project root).
      const localMessages = (await import(`@/messages/${localeString}.json`))
        .default;
      console.log(
        `[i18n] Successfully loaded translations from local file for ${localeString}.`,
      );
      return localMessages;
    } catch (localError) {
      console.error(
        `[i18n] Local fallback also failed for ${localeString}.`,
        localError,
      );

      // --- 3. FAIL GRACEFULLY ---
      // If the CMS failed AND the local file is missing, we must use a minimal set
      // of default messages or let the 404 occur. We'll choose 404 for clarity.
      throw new Error(
        `Critical failure: No translations available for ${localeString}`,
      );
    }
  }
}

export default getRequestConfig(async ({ locale }) => {
  if (!isLocale(locale)) {
    notFound();
  }

  try {
    const messages = await loadMessages(locale as Locale);
    return { locale, messages };
  } catch (error) {
    // If loadMessages throws a critical failure, navigate to 404
    console.error("Final i18n setup failure:", error);
    notFound();
  }
});
