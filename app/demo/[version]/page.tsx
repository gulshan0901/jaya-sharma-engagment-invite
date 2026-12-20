import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DemoExperience from "./DemoExperience";
import {
  demoVersions,
  demoVersionTitles,
  type DemoVersion,
} from "../types";

type Props = {
  params: Promise<{ version: string }>;
};

function isDemoVersion(version: string): version is DemoVersion {
  return demoVersions.some((candidate) => candidate === version);
}

export function generateStaticParams() {
  return demoVersions.map((version) => ({ version }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { version } = await params;
  if (!isDemoVersion(version)) return { title: "Invitation demo not found" };

  return {
    title: `${version.toUpperCase()} · ${demoVersionTitles[version]} Demo`,
    description:
      version === "v1" || version === "v4"
        ? `The supplied ${demoVersionTitles[version]} wedding invitation design, reproduced from its original HTML.`
        : `A private wedding invitation design demo: ${demoVersionTitles[version]}.`,
  };
}

export default async function DemoVersionPage({ params }: Props) {
  const { version } = await params;
  if (!isDemoVersion(version)) notFound();

  if (version === "v1" || version === "v4") {
    const isRoyalMaroon = version === "v1";

    return (
      <main
        aria-label={`${demoVersionTitles[version]} wedding invitation demo`}
        style={{
          background: "#f6f1e9",
          inset: 0,
          position: "fixed",
          zIndex: 100,
        }}
      >
        <iframe
          src={
            isRoyalMaroon
              ? "/demos/vihaan-ishita-wedding-v1.html"
              : "/demos/vihaan-ishita-v4.html"
          }
          title={`Vihaan and Ishita's ${demoVersionTitles[version]} wedding invitation`}
          style={{ border: 0, display: "block", height: "100%", width: "100%" }}
        />
      </main>
    );
  }

  return <DemoExperience version={version} />;
}
