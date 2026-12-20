"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const venueAddress = "Gorkhpur Banquet Hall, Gorakhpur, Uttar Pradesh";
const rsvpMessage = [
  "Congratulations, Rohit & Jaya! ❤️",
  "",
  "Thank you for the invitation. I’m happy to confirm that I’ll be attending your engagement ceremony on 17th January 2027.",
  "",
  "Best wishes to both of you! 💐",
].join("\n");
const invitationUrl = "https://rohit-jaya-engagement-invite.vercel.app/";
const slideCount = 6;
const slideNames = [
  "Invitation cover",
  "Rohit and Jaya",
  "Engagement announcement",
  "Date and venue",
  "Countdown",
  "Thank you",
];

type TransitionDirection = "next" | "previous";
type ShareStatus = "idle" | "shared" | "copied" | "error";

type Countdown =
  | {
      status: "upcoming";
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }
  | { status: "in-progress" }
  | { status: "ended" };

const eventStartsAt = Date.parse("2027-01-17T11:00:00+05:30");
const eventEndsAt = Date.parse("2027-01-17T14:00:00+05:30");

function getCountdown(now = Date.now()): Countdown {
  if (now >= eventEndsAt) return { status: "ended" };
  if (now >= eventStartsAt) return { status: "in-progress" };

  const remainingSeconds = Math.ceil((eventStartsAt - now) / 1_000);

  return {
    status: "upcoming",
    days: Math.floor(remainingSeconds / 86_400),
    hours: Math.floor((remainingSeconds % 86_400) / 3_600),
    minutes: Math.floor((remainingSeconds % 3_600) / 60),
    seconds: remainingSeconds % 60,
  };
}

export default function Home() {
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [departed, setDeparted] = useState<number | null>(null);
  const [leavingDirection, setLeavingDirection] = useState<TransitionDirection | null>(null);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const [countdown, setCountdown] = useState<Countdown | null>(null);
  const invitationRef = useRef<HTMLElement>(null);
  const cardShadeRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicOnRef = useRef(false);
  const currentRef = useRef(0);
  const transitioningRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeHandledRef = useRef(false);

  const playChime = useCallback(() => {
    const audioContext = audioContextRef.current;
    if (!audioContext || !musicOnRef.current) return;

    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const startAt = audioContext.currentTime + index * 0.15;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.035, startAt + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.6);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.65);
    });
  }, []);

  const createSparkles = useCallback((direction: TransitionDirection) => {
    const container = invitationRef.current;
    if (!container) return;

    for (let index = 0; index < 22; index += 1) {
      const sparkle = document.createElement("i");
      sparkle.className = "spark";
      sparkle.style.top = `${Math.random() * container.clientHeight}px`;
      const directionMultiplier = direction === "next" ? 1 : -1;
      sparkle.style.setProperty("--dx", `${directionMultiplier * (40 + Math.random() * 190)}px`);
      sparkle.style.setProperty("--dy", `${Math.random() * 90 - 45}px`);
      sparkle.style.animationDuration = `${0.9 + Math.random() * 0.8}s`;
      sparkle.style.animationDelay = `${Math.random() * 0.35}s`;
      sparkle.style.transform = `scale(${0.6 + Math.random()})`;
      container.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 2200);
    }
  }, []);

  function createConfetti() {
    const container = invitationRef.current;
    if (!container) return;

    const colors = ["#d9b76c", "#f4df9d", "#c98793", "#fff4eb", "#552033"];
    for (let index = 0; index < 40; index += 1) {
      const piece = document.createElement("i");
      piece.className = "confetti";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[index % colors.length];
      piece.style.setProperty("--drift", `${Math.random() * 120 - 60}px`);
      piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      container.appendChild(piece);
      window.setTimeout(() => piece.remove(), 5000);
    }
  }

  const navigateTo = useCallback((target: number) => {
    if (
      transitioningRef.current ||
      target < 0 ||
      target >= slideCount ||
      target === currentRef.current
    ) {
      return;
    }

    transitioningRef.current = true;
    const outgoing = currentRef.current;
    const direction: TransitionDirection = target > outgoing ? "next" : "previous";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLeaving(outgoing);
    setLeavingDirection(direction);
    setDeparted(null);
    currentRef.current = target;
    setCurrent(target);
    setEnvelopeOpened(target > 0);

    const shade = cardShadeRef.current;
    if (shade) {
      shade.classList.remove("play");
      shade.classList.toggle("reverse", direction === "previous");
      if (!reduceMotion) {
        void shade.offsetWidth;
        shade.classList.add("play");
      }
    }

    if (!reduceMotion) {
      createSparkles(direction);
      if (target === 2) createConfetti();
    }
    playChime();

    window.setTimeout(() => {
      setDeparted(outgoing);
      setLeaving(null);
      setLeavingDirection(null);
      transitioningRef.current = false;
    }, reduceMotion ? 0 : 1200);
  }, [createSparkles, playChime]);

  const advance = useCallback(() => {
    if (transitioningRef.current || currentRef.current >= slideCount - 1) return;

    if (currentRef.current === 0 && !envelopeOpened) {
      setEnvelopeOpened(true);
      transitioningRef.current = true;
      playChime();
      const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3200;
      window.setTimeout(() => {
        transitioningRef.current = false;
        navigateTo(1);
      }, delay);
      return;
    }

    navigateTo(currentRef.current + 1);
  }, [envelopeOpened, navigateTo, playChime]);

  const goBack = useCallback(() => {
    if (currentRef.current > 0) navigateTo(currentRef.current - 1);
  }, [navigateTo]);

  const replay = () => {
    if (transitioningRef.current) return;
    currentRef.current = 0;
    transitioningRef.current = false;
    setCurrent(0);
    setLeaving(null);
    setDeparted(null);
    setLeavingDirection(null);
    setEnvelopeOpened(false);
  };

  const toggleMusic = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    await audioContextRef.current.resume();
    const isTurningOn = !musicOnRef.current;
    musicOnRef.current = isTurningOn;
    setMusicOn(isTurningOn);
    if (isTurningOn) playChime();
  };

  const copyAddress = async () => {
    setCopied(false);
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(venueAddress);
      setCopied(true);
    } catch {
      setCopyError(true);
    }
    window.setTimeout(() => {
      setCopied(false);
      setCopyError(false);
    }, 2500);
  };

  const addToCalendar = () => {
    const dateStamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Rohit and Jaya//Engagement//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:engagement-rohit-jaya-20270117@invitation",
      `DTSTAMP:${dateStamp}`,
      "DTSTART;TZID=Asia/Kolkata:20270117T110000",
      "DTEND;TZID=Asia/Kolkata:20270117T140000",
      "SUMMARY:Rohit & Jaya's Engagement",
      "LOCATION:Gorkhpur Banquet Hall\\, Gorakhpur\\, Uttar Pradesh",
      "DESCRIPTION:Join us to celebrate the engagement of Rohit Rai and Jaya Sharma.",
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      "DESCRIPTION:Engagement celebration tomorrow",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Rohit-and-Jaya-Engagement.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const shareInvitation = async () => {
    setShareStatus("idle");
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Rohit & Jaya | Engagement Invitation",
          text: "Join us to celebrate our engagement on 17 January 2027, Gorakhpur.",
          url: invitationUrl,
        });
        setShareStatus("shared");
      } else {
        await navigator.clipboard.writeText(invitationUrl);
        setShareStatus("copied");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareStatus("error");
    }

    window.setTimeout(() => setShareStatus("idle"), 2500);
  };

  useEffect(() => {
    const update = () => {
      const nextCountdown = getCountdown();
      setCountdown((previous) =>
        previous?.status === nextCountdown.status && nextCountdown.status !== "upcoming"
          ? previous
          : nextCountdown
      );
      if (nextCountdown.status === "ended") window.clearInterval(interval);
    };
    const interval = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.querySelector<HTMLCanvasElement>("#particles");
    const container = invitationRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !container || !context) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let particles: Array<{
      x: number;
      y: number;
      radius: number;
      speed: number;
      alpha: number;
      phase: number;
    }> = [];

    const resize = () => {
      width = canvas.width = container.clientWidth;
      height = canvas.height = container.clientHeight;
      particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.3,
        speed: Math.random() * 0.25 + 0.08,
        alpha: Math.random() * 0.5 + 0.15,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        particle.y -= particle.speed;
        particle.x += Math.sin(particle.phase) * 0.15;
        particle.phase += 0.008;
        if (particle.y < 0) particle.y = height;
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(225,193,120,${particle.alpha})`;
        context.shadowColor = "#d9b76c";
        context.shadowBlur = 5;
        context.fill();
      });
      context.shadowBlur = 0;
      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === " ") {
        if (event.target instanceof HTMLElement && event.target.closest("a, button")) return;
        event.preventDefault();
        advance();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        if (event.target instanceof HTMLElement && event.target.closest("a, button")) return;
        event.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance, goBack]);

  const onInvitationClick = (event: React.MouseEvent<HTMLElement>) => {
    if (swipeHandledRef.current) {
      swipeHandledRef.current = false;
      return;
    }
    if (event.target instanceof Element && event.target.closest("a, button")) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const isLeftEdgeTap = event.clientX - bounds.left <= bounds.width * 0.18;
    if (isLeftEdgeTap && currentRef.current > 0) {
      goBack();
    } else {
      advance();
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    swipeHandledRef.current = false;
    if (event.target instanceof Element && event.target.closest("a, button")) {
      pointerStartRef.current = null;
      return;
    }
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;

    event.preventDefault();
    swipeHandledRef.current = true;
    window.setTimeout(() => {
      swipeHandledRef.current = false;
    }, 500);
    if (deltaX < 0) advance();
    else goBack();
  };

  const slideClassName = (index: number) => [
    "slide",
    current === index && "active",
    leaving === index && `leaving ${leavingDirection}`,
    departed === index && "departed",
  ].filter(Boolean).join(" ");

  return (
    <main
      className="invitation"
      id="invitation"
      ref={invitationRef}
      onClick={onInvitationClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { pointerStartRef.current = null; }}
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Screen {current + 1} of {slideCount}: {slideNames[current]}
      </p>
      <canvas id="particles" aria-hidden="true" />
      <div className="progress" role="group" aria-label={`Invitation progress: screen ${current + 1} of ${slideCount}`}>
        {Array.from({ length: slideCount }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Go to screen ${index + 1}`}
            aria-current={index === current ? "step" : undefined}
            onClick={() => navigateTo(index)}
          >
            <span><i style={{ width: index <= current ? "100%" : "0%" }} /></span>
          </button>
        ))}
      </div>

      <button
        className={`music${musicOn ? " playing" : ""}`}
        type="button"
        aria-label={musicOn ? "Turn chime off" : "Turn chime on"}
        aria-pressed={musicOn}
        onClick={toggleMusic}
      >
        {musicOn ? "♫" : "♪"}
      </button>
      <button
        className={`replay${current === slideCount - 1 ? " visible" : ""}`}
        type="button"
        aria-label="Replay invitation"
        onClick={replay}
      >
        ↺
      </button>

      <section
        className={`${slideClassName(0)} cover-slide${envelopeOpened ? " opening" : ""}`}
        aria-hidden={current !== 0}
        inert={current !== 0}
      >
        <div className="cover-atmosphere" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => <span className="petal" key={`petal-${index}`} />)}
          <span className="cover-star" />
          <span className="cover-star" />
        </div>
        <div className="eyebrow cover-eyebrow">A little story written in the stars</div>
        <div className={`envelope${envelopeOpened ? " open" : ""}`}>
          <div className="env-back" />
          <div className="env-card">
            <div className="env-photo">
              <Image
                src="/couple.jpg"
                alt="Rohit and Jaya together"
                fill
                sizes="(max-width: 480px) 68vw, 230px"
              />
            </div>
            <div className="env-card-copy">
              <span className="env-card-kicker">A promise written in the stars</span>
              <span className="env-card-names">Rohit <i>&amp;</i> Jaya</span>
              <span className="env-card-date">17 January 2027</span>
            </div>
          </div>
          <div className="env-front" />
          <div className="env-flap" />
          <div className="seal">R &amp; J</div>
        </div>
        <h2 className="gold cover-title">Two paths.<br />One destiny.</h2>
        <div className="divider" />
        <p className="subtitle">
          {envelopeOpened ? (
            <>The seal is broken<br />your story is unfolding.</>
          ) : (
            <>A keepsake, sealed just for you.</>
          )}
        </p>
        <button
          className="open-invitation"
          type="button"
          onClick={advance}
          disabled={envelopeOpened}
        >
          {envelopeOpened ? "Opening your invitation..." : "Tap to Open Invitation"}
          {!envelopeOpened && <span aria-hidden="true">✦</span>}
        </button>
        <p className="sr-only" aria-live="polite">
          {envelopeOpened ? "Opening your invitation. The seal is breaking." : ""}
        </p>
      </section>

      <section className={slideClassName(1)} aria-hidden={current !== 1} inert={current !== 1}>
        <div className="eyebrow">Written in the stars</div>
        <div className="photo-frame">
          <div className="portrait-mat">
            <Image
              className="portrait-image"
              src="/couple.jpg"
              alt="Rohit Rai and Jaya Sharma together at their engagement"
              fill
              sizes="(max-width: 480px) 70vw, 270px"
            />
          </div>
          <span className="photo-ornament photo-ornament-left" aria-hidden="true">✦</span>
          <span className="photo-ornament photo-ornament-right" aria-hidden="true">✧</span>
        </div>
        <div className="names">
          <h1 className="name gold">Rohit Rai</h1>
          <span className="ampersand">&amp;</span>
          <h1 className="name gold">Jaya Sharma</h1>
        </div>
        <div className="divider" />
        <p className="vibe">
          Two different worlds.<br />One beautiful forever.
          <span className="extra"><br /><br />And our favorite plot twist<br />is becoming each other&apos;s destiny.</span>
        </p>
        <div className="tap">Tap to continue</div>
      </section>

      <section className={slideClassName(2)} aria-hidden={current !== 2} inert={current !== 2}>
        <div className="celebration">A NEW CHAPTER BEGINS</div>
        <h1 className="big-moment gold">We&apos;re<br />Getting<br />Engaged!</h1>
        <div className="divider" />
        <p className="subtitle">Two hearts, one promise,<br />a lifetime of beautiful memories.</p>
        <div className="rings">♡ &amp; ♡</div>
        <div className="tap">Tap to continue</div>
      </section>

      <section className={slideClassName(3)} aria-hidden={current !== 3} inert={current !== 3}>
        <div className="eyebrow">Save the date</div>
        <h2 className="gold">The Big Day</h2>
        <div className="details">
          <div className="detail-card">
            <div className="detail-label">Date</div>
            <div className="detail-value">17 January 2027</div>
            <div className="detail-sub">Sunday · A day to remember</div>
          </div>
          <div className="detail-card">
            <div className="detail-label">Time</div>
            <div className="detail-value">11:00 AM</div>
            <div className="detail-sub">We can&apos;t wait to celebrate with you</div>
          </div>
          <div className="detail-card">
            <div className="detail-label">Venue</div>
            <div className="detail-value">Gorkhpur Banquet Hall</div>
            <div className="detail-sub">Gorakhpur, Uttar Pradesh</div>
          </div>
        </div>
        <div className="action-row">
          <a
            className="action"
            href="https://www.google.com/maps/dir/?api=1&destination=Gorkhpur+Banquet+Hall+Gorakhpur"
            target="_blank"
            rel="noopener noreferrer"
          >
            ↗ Get Directions
          </a>
          <button className="action" type="button" onClick={copyAddress}>
            {copied ? "✓ Copied" : copyError ? "Copy unavailable" : "⧉ Copy Address"}
          </button>
        </div>
        <div className="tap">Tap to continue</div>
      </section>

      <section className={slideClassName(4)} aria-hidden={current !== 4} inert={current !== 4}>
        <div className="eyebrow">The countdown to forever</div>
        <h2 className="gold">Until we say<br />“Yes!”</h2>
        <p className="subtitle date-subtitle">
          17 January 2027
          <span>11:00 AM · IST</span>
        </p>
        <div className="countdown" role="group" aria-label="Time remaining until the engagement">
          {countdown?.status === "upcoming" ? (
            [
              { label: "DAYS", value: countdown.days },
              { label: "HOURS", value: countdown.hours },
              { label: "MIN", value: countdown.minutes },
              { label: "SEC", value: countdown.seconds },
            ].map(({ label, value }) => (
              <div className="time-box" key={label}>
                <strong className="countdown-value" key={value}>{String(value).padStart(2, "0")}</strong>
                <small>{label}</small>
              </div>
            ))
          ) : countdown?.status === "in-progress" ? (
            <div className="countdown-message" role="status">
              <span className="countdown-ornament" aria-hidden="true">✦</span>
              <strong>Today is our special day!</strong>
              <span>Our engagement celebration is underway.</span>
            </div>
          ) : countdown?.status === "ended" ? (
            <div className="countdown-message" role="status">
              <span className="countdown-ornament" aria-hidden="true">♡</span>
              <strong>Thank you for celebrating with us!</strong>
              <span>We&apos;ll cherish every memory.</span>
            </div>
          ) : (
            <div className="countdown-message countdown-loading" aria-hidden="true">
              Preparing the countdown...
            </div>
          )}
        </div>
        <p className="subtitle presence-note">
          {countdown?.status === "ended"
            ? <>Thank you for being part<br />of our celebration.</>
            : <>Your presence will make<br />our special day even more magical.</>}
        </p>
      </section>

      <section className={slideClassName(5)} aria-hidden={current !== 5} inert={current !== 5}>
        <div className="eyebrow">With gratitude</div>
        <h2 className="gold">Thank you for being<br />part of our story.</h2>
        <div className="divider" />
        <p className="subtitle">We can&apos;t wait to celebrate with you!</p>
        <p className="final-note">With love, Rohit &amp; Jaya ❤️</p>
        <div className="closing-actions">
          <a
            className="action primary"
            href={`https://wa.me/918340172949?text=${encodeURIComponent(rsvpMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            ♡ Confirm Attendance on WhatsApp
          </a>
          <button className="action" type="button" onClick={addToCalendar}>＋ Add to Calendar</button>
          <button className="action" type="button" onClick={shareInvitation}>
            {shareStatus === "shared" ? "✓ Invitation shared" : shareStatus === "copied" ? "✓ Link copied" : shareStatus === "error" ? "Share unavailable" : "↗ Share Invitation"}
          </button>
        </div>
      </section>

      <div className="card-shade" ref={cardShadeRef} aria-hidden="true" />
    </main>
  );
}
