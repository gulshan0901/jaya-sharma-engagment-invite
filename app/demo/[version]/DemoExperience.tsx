"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./demo.module.css";
import { demoVersions, demoVersionTitles, type DemoVersion } from "../types";

const weddingAddress = "Lake Pichola Road, Hanuman Ghat, Udaipur, Rajasthan 313001";
const weddingVenue = "Lakshmi Vilas Bagh, Udaipur";
const weddingStartsAt = Date.parse("2027-02-20T21:15:00+05:30");

const festivities = [
  {
    title: "Mata Pujan",
    date: "Wednesday, 17 February 2027",
    time: "10:00 am",
    venue: "Agarwal Niwas",
    dress: "Traditional wear",
    motif: "✺",
  },
  {
    title: "Haldi",
    date: "Thursday, 18 February 2027",
    time: "11:00 am",
    venue: "Garden Lawns",
    dress: "Wear yellow",
    motif: "✿",
  },
  {
    title: "Mehendi",
    date: "Thursday, 18 February 2027",
    time: "4:00 pm",
    venue: "The Courtyard",
    dress: "Wear green",
    motif: "❋",
  },
  {
    title: "Sangeet",
    date: "Friday, 19 February 2027",
    time: "7:30 pm",
    venue: "Darbar Hall",
    dress: "Indo-western",
    motif: "♫",
  },
  {
    title: "Baraat & Pheras",
    date: "Saturday, 20 February 2027",
    time: "Baraat 7:00 pm · Pheras 9:15 pm",
    venue: "Lakeside Mandap, Lakshmi Vilas Bagh",
    dress: "Red & gold",
    motif: "✧",
  },
  {
    title: "Grand Reception",
    date: "Sunday, 21 February 2027",
    time: "8:00 pm",
    venue: "Sheesh Mahal Lawns",
    dress: "Black tie & sarees",
    motif: "❀",
  },
];

type Props = {
  version: DemoVersion;
};

type Countdown =
  | { status: "upcoming"; days: number; hours: number; minutes: number; seconds: number }
  | { status: "complete" };

function getCountdown(now = Date.now()): Countdown {
  const remaining = weddingStartsAt - now;
  if (remaining <= 0) return { status: "complete" };

  const totalSeconds = Math.ceil(remaining / 1_000);
  return {
    status: "upcoming",
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function DemoExperience({ version }: Props) {
  const [opened, setOpened] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const update = () => setCountdown(getCountdown());
    update();
    const interval = window.setInterval(update, 1_000);
    return () => window.clearInterval(interval);
  }, []);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${weddingVenue}, ${weddingAddress}`);
      setCopyStatus("Address copied");
    } catch {
      setCopyStatus("Copy is unavailable in this preview");
    }
    window.setTimeout(() => setCopyStatus(""), 2_500);
  };

  const addToCalendar = () => {
    const timestamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vihaan and Ishita//Wedding Demo//EN",
      "BEGIN:VEVENT",
      "UID:vihaan-ishita-wedding-demo-20270220@invitation",
      `DTSTAMP:${timestamp}`,
      "DTSTART;TZID=Asia/Kolkata:20270220T211500",
      "DTEND;TZID=Asia/Kolkata:20270220T221500",
      "SUMMARY:Vihaan & Ishita — Wedding Pheras",
      `LOCATION:${weddingVenue}\\, ${weddingAddress.replaceAll(",", "\\,")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Vihaan-and-Ishita-Wedding-Demo.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${weddingVenue}, ${weddingAddress}`)}`;
  const versionIndex = demoVersions.indexOf(version);
  const previousVersion = demoVersions[(versionIndex + demoVersions.length - 1) % demoVersions.length];
  const nextVersion = demoVersions[(versionIndex + 1) % demoVersions.length];

  return (
    <main className={styles.shell} data-version={version}>
      <header className={styles.toolbar}>
        <Link href="/demo" className={styles.toolbarLink}>← All demos</Link>
        <span className={styles.toolbarLabel}>{version.toUpperCase()} · DESIGN DEMO</span>
        <Link href="/" className={styles.toolbarLink}>Exit preview</Link>
      </header>

      <div className={styles.document}>
        <Hero version={version} opened={opened} onOpen={() => setOpened(true)} />

        <section className={`${styles.section} ${styles.family}`} id="family">
          <p className={styles.invocation}>॥ श्री गणेशाय नमः ॥</p>
          <p className={styles.sectionKicker}>WITH THE BLESSINGS OF OUR FAMILIES</p>
          <div className={styles.familyNames}>
            <h2>Vihaan</h2>
            <span>&amp;</span>
            <h2>Ishita</h2>
          </div>
          <div className={styles.parents}>
            <p><strong>Son of</strong> Mr. Sanjay Agarwal &amp; Mrs. Rekha Agarwal</p>
            <p><strong>Daughter of</strong> Mr. Mahendra Singh Rathore &amp; Mrs. Kavita Rathore</p>
          </div>
          <p className={styles.request}>
            Together with their families, Vihaan and Ishita request the pleasure of your company at their wedding.
          </p>
        </section>

        {(version === "v2" || version === "v3") && (
          <section className={`${styles.section} ${styles.dateReveal}`} id="save-the-date">
            <p className={styles.sectionKicker}>A LITTLE KEEPSAKE</p>
            <h2>{version === "v2" ? "Scratch to reveal" : "Save the date"}</h2>
            <div className={`${styles.heartCard} ${dateRevealed ? styles.heartRevealed : ""}`}>
              {dateRevealed ? (
                <div className={styles.revealedDate} aria-live="polite">
                  <span>Save the Date</span>
                  <strong>Saturday<br />20 February 2027</strong>
                  <span>Pheras at 9:15 pm</span>
                  <span>Lakshmi Vilas Bagh, Udaipur</span>
                </div>
              ) : (
                <>
                  <span className={styles.foilHeart} aria-hidden="true">♥</span>
                  <button
                    className={styles.revealButton}
                    type="button"
                    aria-expanded={dateRevealed}
                    onClick={() => setDateRevealed(true)}
                  >
                    {version === "v2" ? "Tap to reveal the date" : "Tap to reveal"}
                  </button>
                </>
              )}
            </div>
          </section>
        )}

        <section className={`${styles.section} ${styles.countdownSection}`} id="countdown">
          <p className={styles.sectionKicker}>A DATE TO REMEMBER</p>
          <h2>Until forever begins</h2>
          <p className={styles.eventDate}>Saturday, 20 February 2027 <span>· 9:15 pm IST</span></p>
          {countdown?.status === "upcoming" ? (
            <div className={styles.countdown} role="group" aria-label="Time remaining until the wedding">
              {[
                { label: "DAYS", value: countdown.days },
                { label: "HOURS", value: countdown.hours },
                { label: "MIN", value: countdown.minutes },
                { label: "SEC", value: countdown.seconds },
              ].map(({ label, value }) => (
                <div className={styles.timeTile} key={label}>
                  <strong key={value}>{String(value).padStart(2, "0")}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.countdownComplete} role="status">
              {countdown?.status === "complete" ? "The wedding day is here ✦" : "Preparing the countdown"}
            </p>
          )}
          <button className={styles.secondaryButton} type="button" onClick={addToCalendar}>
            Add to calendar
          </button>
        </section>

        <section className={`${styles.section} ${styles.festivities}`} id="festivities">
          <p className={styles.sectionKicker}>17 — 21 FEBRUARY 2027</p>
          <h2>Wedding festivities</h2>
          {version === "v2" ? (
            <div className={styles.carousel}>
              <button
                className={styles.carouselButton}
                type="button"
                aria-label="Previous function"
                onClick={() => setActiveEvent((activeEvent + festivities.length - 1) % festivities.length)}
              >
                ‹
              </button>
              <EventCard event={festivities[activeEvent]} index={activeEvent} />
              <button
                className={styles.carouselButton}
                type="button"
                aria-label="Next function"
                onClick={() => setActiveEvent((activeEvent + 1) % festivities.length)}
              >
                ›
              </button>
            </div>
          ) : (
            <div className={styles.eventGrid} data-layout={version}>
              {festivities.map((event, index) => (
                <EventCard event={event} index={index} key={event.title} />
              ))}
            </div>
          )}
          {version === "v2" && (
            <p className={styles.carouselCount}>{String(activeEvent + 1).padStart(2, "0")} / 06</p>
          )}
        </section>

        {(version === "v1" || version === "v4") && <Gallery version={version} />}

        <section className={`${styles.section} ${styles.location}`} id="location">
          <p className={styles.sectionKicker}>A PLACE TO GATHER</p>
          <h2>How to reach</h2>
          <div className={`${styles.scrollCard} ${locationOpen ? styles.scrollOpen : ""}`}>
            <div className={styles.scrollRoll} aria-hidden="true" />
            <p className={styles.scrollHint}>
              {locationOpen ? "Your celebration awaits" : "Pull to reveal the venue"}
            </p>
            <button
              className={styles.secondaryButton}
              type="button"
              aria-expanded={locationOpen}
              onClick={() => setLocationOpen((isOpen) => !isOpen)}
            >
              {locationOpen ? "Close venue details" : "Open venue scroll"}
            </button>
            {locationOpen && (
              <div className={styles.venueDetails}>
                <div className={styles.lakeArt} aria-hidden="true">
                  <span>LAKE PICHOLA</span>
                  <i />
                  <i />
                  <i />
                </div>
                <h3>Lakshmi Vilas Bagh</h3>
                <p>{weddingAddress}</p>
                <div className={styles.venueActions}>
                  <a className={styles.primaryButton} href={mapUrl} target="_blank" rel="noreferrer">
                    Get directions
                  </a>
                  <button className={styles.secondaryButton} type="button" onClick={copyAddress}>
                    Copy address
                  </button>
                </div>
                <p className={styles.copyStatus} role="status">{copyStatus}</p>
              </div>
            )}
            <div className={styles.scrollRoll} aria-hidden="true" />
          </div>
        </section>

        <footer className={styles.footer}>
          <p>With love, Vihaan &amp; Ishita</p>
          <span aria-hidden="true">✿</span>
          <nav aria-label="Other demo versions">
            <Link href={`/demo/${previousVersion}`}>← {previousVersion.toUpperCase()}</Link>
            <Link href="/demo">All versions</Link>
            <Link href={`/demo/${nextVersion}`}>{nextVersion.toUpperCase()} →</Link>
          </nav>
          <small>Private prototype · Separate from the live invitation</small>
        </footer>
      </div>
    </main>
  );
}

function Hero({
  version,
  opened,
  onOpen,
}: {
  version: DemoVersion;
  opened: boolean;
  onOpen: () => void;
}) {
  if (version === "v1") {
    return (
      <section className={`${styles.hero} ${styles.royalHero}`}>
        <div className={styles.marigoldGarland} aria-hidden="true">✿ ── ✾ ── ✿ ── ✾ ── ✿</div>
        <article className={`${styles.bookCover} ${opened ? styles.bookOpen : ""}`}>
          <span className={styles.bookOrnament} aria-hidden="true">✧</span>
          <p className={styles.invocation}>॥ श्री गणेशाय नमः ॥</p>
          <div className={styles.bookSeal}>शुभ विवाह</div>
          <h1>Vihaan <i>&amp;</i> Ishita</h1>
          <p className={styles.bookCaption}>Saturday · 20 February 2027 · Udaipur</p>
          <button className={styles.heroButton} type="button" onClick={onOpen}>
            {opened ? "The wedding book is open" : "Tap the book to open"}
          </button>
        </article>
        <p className={styles.heroFootnote}>A royal invitation, made with love</p>
      </section>
    );
  }

  if (version === "v2") {
    return (
      <section className={`${styles.hero} ${styles.envelopeHero}`}>
        <p className={styles.sectionKicker}>A SEALED INVITATION</p>
        <div className={`${styles.envelope} ${opened ? styles.envelopeOpen : ""}`}>
          <div className={styles.envelopeLetter}>
            <span>WITH THE BLESSINGS OF OUR FAMILIES</span>
            <strong>Vihaan <i>&amp;</i> Ishita</strong>
            <small>request the pleasure of your company</small>
            <small>20 February 2027 · Udaipur</small>
          </div>
          <div className={styles.envelopeBody} />
          <div className={styles.envelopeFlap} />
          <button className={styles.waxSeal} type="button" onClick={onOpen} aria-label="Open the wedding invitation">
            {opened ? "✦" : "शुभ"}
          </button>
        </div>
        <p className={styles.heroFootnote}>{opened ? "The invitation is unfolding" : "Tap the seal to open"}</p>
      </section>
    );
  }

  if (version === "v3") {
    return (
      <section className={`${styles.hero} ${styles.stationeryHero}`}>
        <div className={styles.flowerCorners} aria-hidden="true">✿ <span>❀</span> ✿</div>
        <article className={styles.stationeryCard}>
          <p className={styles.invocation}>॥ श्री गणेशाय नमः ॥</p>
          <div className={styles.fineRule}><span>✿</span></div>
          <p className={styles.sectionKicker}>WITH THEIR FAMILIES</p>
          <h1>Vihaan <i>&amp;</i> Ishita</h1>
          <p className={styles.stationeryCopy}>
            request the pleasure of your company<br />at their wedding
          </p>
          <button className={styles.heroButton} type="button" onClick={onOpen}>
            {opened ? "Invitation opened" : "Open the invitation"}
          </button>
          <p className={styles.paperNote}>A character-free stationery concept</p>
        </article>
      </section>
    );
  }

  return (
    <section className={`${styles.hero} ${styles.sageHero}`}>
      <div className={`${styles.gatefold} ${opened ? styles.gateOpen : ""}`}>
        <div className={styles.courtyard}>
          <span className={styles.invocation}>॥ श्री गणेशाय नमः ॥</span>
          <div className={styles.fountainArt} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <h1>Vihaan <i>&amp;</i> Ishita</h1>
          <p>Wedding Invitation</p>
        </div>
        <div className={styles.gateLeft} aria-hidden="true" />
        <div className={styles.gateRight} aria-hidden="true" />
        <button className={styles.gateMedallion} type="button" onClick={onOpen} aria-expanded={opened}>
          {opened ? "OPEN" : "TAP TO OPEN"}
        </button>
      </div>
      <p className={styles.heroFootnote}>Sage gatefold · blush theatre · ivory paper</p>
    </section>
  );
}

function EventCard({
  event,
  index,
}: {
  event: (typeof festivities)[number];
  index: number;
}) {
  return (
    <article className={styles.eventCard}>
      <span className={styles.eventMotif} aria-hidden="true">{event.motif}</span>
      <p className={styles.eventNumber}>FUNCTION 0{index + 1}</p>
      <h3>{event.title}</h3>
      <p>{event.date}</p>
      <p>{event.time}</p>
      <p>{event.venue}</p>
      <div className={styles.dressCode}>
        <span className={styles.dressSwatch} aria-hidden="true" />
        <span>Dress code: <strong>{event.dress}</strong></span>
      </div>
    </article>
  );
}

function Gallery({ version }: { version: DemoVersion }) {
  const scenes = [
    { title: "The courtyard", icon: "❀" },
    { title: "Haldi sunshine", icon: "✿" },
    { title: "Sangeet evening", icon: "♫" },
    { title: "Lakeside mandap", icon: "✧" },
  ];

  return (
    <section className={`${styles.section} ${styles.gallery}`} id="gallery">
      <p className={styles.sectionKicker}>{version === "v1" ? "OUR STORY" : "WEDDING GLIMPSES"}</p>
      <h2>{version === "v1" ? "Moments to remember" : "Little scenes from our day"}</h2>
      <div className={styles.galleryGrid}>
        {scenes.map((scene, index) => (
          <article className={styles.galleryTile} data-scene={index} key={scene.title}>
            <span aria-hidden="true">{scene.icon}</span>
            <p>{scene.title}</p>
          </article>
        ))}
      </div>
      <p className={styles.paperNote}>Artwork placeholders · add personal photos to customize</p>
    </section>
  );
}
