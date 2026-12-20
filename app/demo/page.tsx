import type { Metadata } from "next";
import Link from "next/link";
import styles from "./demo.module.css";
import {
  demoVersions,
  demoVersionDescriptions,
  demoVersionTitles,
} from "./types";

export const metadata: Metadata = {
  title: "Invitation design demos | Vihaan & Ishita",
  description: "Explore four separate wedding invitation design demos for Vihaan and Ishita.",
};

export default function DemoGalleryPage() {
  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.kicker}>PRIVATE DESIGN PREVIEW</p>
        <h1>Four invitations.<br />One celebration.</h1>
        <p className={styles.intro}>
          Explore four visual directions based on your prompt collection.
          These demos use the sample Vihaan &amp; Ishita details and are completely
          separate from the live Rohit &amp; Jaya invitation.
        </p>
      </header>

      <section className={styles.grid} aria-label="Invitation demo versions">
        {demoVersions.map((version, index) => (
          <Link
            className={styles.card}
            data-version={version}
            href={`/demo/${version}`}
            key={version}
          >
            <span className={styles.number}>0{index + 1} / PDF PROMPT 0{index + 1}</span>
            <span className={styles.swatches} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <h2>{demoVersionTitles[version]}</h2>
            <p>{demoVersionDescriptions[version]}</p>
            <span className={styles.open}>Open demo <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </section>

      <aside className={styles.note}>
        <span aria-hidden="true">✦</span>
        <p>
          Demo artwork is CSS-made; no supplied reference video or wedding
          soundtrack was included. No changes were made to the live invitation.
        </p>
      </aside>

      <Link className={styles.returnLink} href="/">
        Return to the live invitation
      </Link>
    </main>
  );
}
