import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The web app is server-rendered (Next.js + Postgres), so the Android shell
 * loads the deployed app URL. Set CAPACITOR_SERVER_URL when syncing/building:
 *
 *   $env:CAPACITOR_SERVER_URL="https://your-app.vercel.app"; npx cap sync android
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: "in.edu.ctkec.imanuelcanteen",
  appName: "Imanuel Canteen",
  webDir: "capacitor-web",
  backgroundColor: "#F7F8F3",
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          androidScheme: "https",
          cleartext: serverUrl.startsWith("http://"),
        },
      }
    : {}),
};

export default config;
