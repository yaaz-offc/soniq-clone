import type { CoverTheme } from "@/lib/types";

/**
 * Local demo profile shown at /profile. Soniq v1.0 has no accounts or sign-in,
 * so these details are fictional and live only in the app UI.
 */
export const DEMO_PROFILE = {
  name: "Rowan Vale",
  initials: "RV",
  handle: "rowan.vale",
  plan: "Soniq Free",
  bio: "Sunset synths, slow Sundays, and songs that sound like open windows. Always building the next road-trip mix.",
  location: "Portland, Oregon",
  joined: "March 2024",
  email: "rowan.vale@example.com",
  followers: 248,
  following: 91,
  banner: {
    variant: "wave",
    from: "#FF8A5B",
    via: "#D6428F",
    to: "#2A145C",
  } satisfies CoverTheme,
} as const;
