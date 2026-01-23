// next-intl.d.ts - Updated for External CMS

// 1. Define the structure of your expected translation object (Interface).
//    This structure should match the JSON object that your Payload CMS
//    API endpoint returns for static UI translations (e.g., button labels,
//    navigation links, static form labels).
interface Messages {
  Metadata: {
    siteName: string;
    homepageDescription: string;
  };
  HomePage: {
    heroTitle: string;
    heroSubtitle: string;
    sectionTitle: string;
  };
  Common: {
    viewMore: string;
    languageSwitcher: string;
    // Add more properties as your UI grows
    back: string;
  };
  // You might also have a dedicated namespace for navigation, forms, etc.
  Navigation: {
    about: string;
    contact: string;
  };
}

// 2. Assign the structure to the IntlMessages type, which next-intl uses.
type IntlMessages = Messages;

// 3. Declare the global interface required by next-intl.
declare interface IntlConfig {
  messages: IntlMessages;
}
