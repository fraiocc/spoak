export const config = {
  apiUrl:        process.env.NEXT_PUBLIC_API_URL        ?? "/api",
  siteName:      process.env.NEXT_PUBLIC_SITE_NAME      ?? "Spoak",
  defaultLocale: process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en",
};
