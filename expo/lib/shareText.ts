/** The website, shared until the app has a Google Play page. */
export const WEB_URL = "https://learnairlinelogos.lovable.app";

/** The app's Google Play page. Leave null until the app is listed there; the website is shared meanwhile. */
export const PLAY_STORE_URL: string | null = null;

/** The link friends receive: Google Play once the app is listed, the website until then. */
export function shareLink(storeUrl: string | null = PLAY_STORE_URL): string {
  return storeUrl?.trim() || WEB_URL;
}

export function inviteMessage(link: string = shareLink()): string {
  return `Check out Find The Airline! A fun way for kids to learn airline logos: ${link}`;
}

export function scoreMessage(score: number, answered: number, link: string = shareLink()): string {
  return `I got ${score} out of ${answered} airline logos right in Find The Airline! Can you beat my score? ${link}`;
}
