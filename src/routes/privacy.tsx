import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const TITLE = "Privacy Policy - Find The Airline";
const DESCRIPTION =
  "How the Find The Airline website and Android app handle information: no accounts, no personal details asked, child-directed ads in the app.";
const EMAIL = "mailappu@gmail.com";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-primary">{title}</h2>
      {children}
    </section>
  );
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">
      {children}
    </a>
  );
}

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-background px-6 py-10">
      <main className="mx-auto max-w-3xl space-y-8 rounded-3xl bg-card p-6 text-base leading-relaxed text-foreground shadow-xl sm:p-10">
        <header className="space-y-2">
          <Link to="/" className="text-sm font-bold text-primary underline">
            Back to Find The Airline
          </Link>
          <h1 className="text-4xl font-bold text-primary">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Last updated: 20 December 2026</p>
        </header>

        <p>
          Find The Airline is a learning game that helps young children recognise airline logos. This policy covers the
          website at learnairlinelogos.lovable.app and the Find The Airline app for Android. It is run by Pradeep, an
          individual developer. For any question about this policy, write to{" "}
          <a href={`mailto:${EMAIL}`} className="text-primary underline">
            {EMAIL}
          </a>
          .
        </p>

        <Section title="What we do not ask for">
          <p>
            There are no accounts and no sign-in. We never ask for a name, email address, phone number, date of birth,
            photos, contacts or precise location. Quiz scores stay on the screen and are not saved or sent to us.
          </p>
        </Section>

        <Section title="Children">
          <p>
            Find The Airline is made for children aged 3 to 8, used with a parent or guardian. We do not knowingly
            collect personal information from children. If you believe a child has given us personal information, write
            to {EMAIL} and we will delete it.
          </p>
        </Section>

        <Section title="Saying an answer out loud">
          <p>
            In Quiz Mode a child can say the airline's name instead of tapping it. This is optional and only works
            after microphone permission is given. The microphone listens only while the "say your answer" button is
            active.
          </p>
          <p>
            The speech is turned into text by the speech service of your phone or browser (for example Google's or
            Apple's). That service may send the audio to its own servers to recognise the words. We do not receive,
            record or store the audio. The app only gets the recognised words, compares them with the answer, and then
            discards them. You can turn microphone permission off at any time in your device or browser settings and
            keep playing by tapping the answers.
          </p>
        </Section>

        <Section title="Ads in the Android app">
          <p>
            The Android app shows one banner ad at the bottom of the screen, provided by Google AdMob. The website
            shows no ads. We have set the ads up for a children's audience: every ad request is marked as
            child-directed and for users under the age of consent, only non-personalised ads are requested, and ad
            content is limited to the "G" (general audiences) rating. The app does not ask for the device's
            advertising ID: the Android permission needed to read it is removed from the app.
          </p>
          <p>
            To deliver ads, Google's advertising software in the app automatically collects and shares with Google the
            device's IP address (which can be used to estimate a general location), interactions with the app and its
            ads, diagnostic information such as crash and performance data, and device or account identifiers. Google
            uses this for advertising, analytics and fraud prevention.{" "}
            <Out href="https://policies.google.com/privacy">Google's privacy policy</Out> and{" "}
            <Out href="https://policies.google.com/technologies/partner-sites">
              how Google uses information from apps that use its services
            </Out>{" "}
            explain how Google handles it.
          </p>
        </Section>

        <Section title="What is kept on your device">
          <p>
            The Android app keeps a small amount of information on the device so it works smoothly: a copy of the logo
            list and images so they load quickly, and simple notes such as whether the voice-answer introduction has
            already been shown. None of this identifies you, and it is removed when you uninstall the app or clear its
            data.
          </p>
        </Section>

        <Section title="Website statistics">
          <p>
            The website uses Lovable's visitor analytics. It uses no cookies, stores nothing on your device, does not
            keep IP addresses and does not identify visitors. Lovable collects this data for us.{" "}
            <Out href="https://lovable.dev/privacy">Lovable's privacy policy</Out> explains how it handles it.
          </p>
          <p>
            It records the pages visited, where visitors came from, their country, browser, operating system and device
            type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed
            data is kept for 90 days and daily summaries for a year.
          </p>
          <p>
            We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control
            signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and
            errors. This uses no cookies and doesn't identify you.
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the
            same version of the site. It holds no information about you and expires within 7 days. We set no
            advertising or tracking cookies on the website.
          </p>
        </Section>

        <Section title="Loading the logos">
          <p>
            The logo list and images are loaded from our hosting provider, Lovable. As with any website or app, its
            servers receive standard technical information, such as an IP address, in order to deliver the content.
          </p>
        </Section>

        <Section title="Sharing">
          <p>
            "Share with Friends" and "Share My Score" open your phone's own share menu with a short message and a link.
            You choose whether and where to send it. We do not see who you share with.
          </p>
        </Section>

        <Section title="Selling or sharing information">
          <p>
            We do not sell personal information. Information is shared only with the service providers named above
            (Google for ads in the Android app, Lovable for hosting and website statistics), for the purposes described.
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>
            If the website or app changes in a way that affects privacy, we will update this page and the date at the
            top.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Pradeep,{" "}
            <a href={`mailto:${EMAIL}`} className="text-primary underline">
              {EMAIL}
            </a>
          </p>
        </Section>
      </main>
    </div>
  );
}
