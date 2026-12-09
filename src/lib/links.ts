/**
 * Android app download link.
 *
 * There is no Play Store listing yet. The app is shared as a direct link.
 * Set VITE_APK_URL in .env to that link, for example:
 *   VITE_APK_URL=https://example.com/mychoice.apk
 * If you host the file in this site, copy it to public/mychoice.apk and set
 *   VITE_APK_URL=/mychoice.apk
 *
 * When VITE_APK_URL is empty, APK_URL is null and the buttons show
 * "coming soon" instead of a broken download.
 */
const configured = (import.meta.env.VITE_APK_URL as string | undefined)?.trim()

export const APK_URL: string | null = configured || null

/** True when a real download link exists. */
export const APK_READY = APK_URL !== null
