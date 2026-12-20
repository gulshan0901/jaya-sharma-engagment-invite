"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const venueAddress = "Gorkhpur Banquet Hall, Gorakhpur, Uttar Pradesh";
const rsvpMessage = [
  "Congratulations, Rohit & Jaya! ❤️",
  "",
  "Thank you for the invitation. I’m happy to confirm that I’ll be attending your engagement ceremony on 17th January 2027.",
  "",
  "Best wishes to both of you! 💐",
].join("\n");
const slideCount = 5;

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function getCountdown(): Countdown | null {
  const targetDate = new Date(2027, 0, 17, 11, 0, 0).getTime();
  const difference = targetDate - Date.now();

  if (difference <= 0) return null;

  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference % 86_400_000) / 3_600_000),
    minutes: Math.floor((difference % 3_600_000) / 60_000),
    seconds: Math.floor((difference % 60_000) / 1_000),
  };
}

export default function Home() {
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [departed, setDeparted] = useState<number | null>(null);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [countdown, setCountdown] = useState<Countdown | null>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const invitationRef = useRef<HTMLElement>(null);
  const cardShadeRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicOnRef = useRef(false);
  const currentRef = useRef(0);
  const transitioningRef = useRef(false);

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

  const createSparkles = useCallback(() => {
    const container = invitationRef.current;
    if (!container) return;

    for (let index = 0; index < 22; index += 1) {
      const sparkle = document.createElement("i");
      sparkle.className = "spark";
      sparkle.style.top = `${Math.random() * container.clientHeight}px`;
      sparkle.style.setProperty("--dx", `${40 + Math.random() * 190}px`);
      sparkle.style.setProperty("--dy", `${Math.random() * 90 - 45}px`);
      sparkle.style.animationDuration = `${0.9 + Math.random() * 0.8}s`;
      sparkle.style.animationDelay = `${Math.random() * 0.35}s`;
      sparkle.style.transform = `scale(${0.6 + Math.random()})`;
      container.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 2200);
    }
  }, []);

  const advance = useCallback(() => {
    if (transitioningRef.current || currentRef.current >= slideCount - 1) return;

    if (currentRef.current === 0 && !envelopeOpened) {
      setEnvelopeOpened(true);
      transitioningRef.current = true;
      playChime();
      window.setTimeout(() => {
        transitioningRef.current = false;
        advanceSlide();
      }, 2600);
      return;
    }

    advanceSlide();

    function advanceSlide() {
      if (transitioningRef.current || currentRef.current >= slideCount - 1) return;
      transitioningRef.current = true;
      const outgoing = currentRef.current;
      setLeaving(outgoing);
      setDeparted(null);
      currentRef.current += 1;
      setCurrent(currentRef.current);
      const shade = cardShadeRef.current;
      if (shade) {
        shade.classList.remove("play");
        void shade.offsetWidth;
        shade.classList.add("play");
      }
      createSparkles();
      playChime();

      if (currentRef.current === 2) createConfetti();

      window.setTimeout(() => {
        setDeparted(outgoing);
        setLeaving(null);
        transitioningRef.current = false;
      }, 1200);
    }
  }, [createSparkles, envelopeOpened, playChime]);

  const createConfetti = () => {
    const container = invitationRef.current;
    if (!container) return;

    const colors = ["#d9b76c", "#f4df9d", "#b95c87", "#f5ead5", "#174739"];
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
  };

  const replay = () => {
    if (transitioningRef.current) return;
    currentRef.current = 0;
    transitioningRef.current = false;
    setCurrent(0);
    setLeaving(null);
    setDeparted(null);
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

  useEffect(() => {
    const update = () => setCountdown(getCountdown());
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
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
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance]);

  const onInvitationClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button")) return;
    advance();
  };

  return (
    <main className="invitation" id="invitation" ref={invitationRef} onClick={onInvitationClick}>
      <canvas id="particles" aria-hidden="true" />
      <div className="progress" aria-label={`Invitation screen ${current + 1} of ${slideCount}`}>
        {Array.from({ length: slideCount }, (_, index) => (
          <span key={index}>
            <i style={{ width: index <= current ? "100%" : "0%" }} />
          </span>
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

      <section className={`slide${current === 0 ? " active" : ""}${leaving === 0 ? " leaving" : ""}${departed === 0 ? " departed" : ""}`} aria-hidden={current !== 0}>
        <div className="eyebrow">A little story written in the stars</div>
        <div className={`envelope${envelopeOpened ? " open" : ""}`}>
          <div className="env-back" />
          <div className="env-card"><div className="env-photo" /></div>
          <div className="env-front" />
          <div className="env-flap" />
          <div className="seal">R &amp; J</div>
        </div>
        <h2 className="gold">Two paths.<br />One destiny.</h2>
        <div className="divider" />
        <p className="subtitle">
          {envelopeOpened ? (
            <>The seal is broken<br />your story is unfolding.</>
          ) : (
            <>Tap to break the seal<br />and discover our next chapter.</>
          )}
        </p>
        <div className="tap">{envelopeOpened ? "Opening your invitation" : "Tap to open"}</div>
      </section>

      <section className={`slide${current === 1 ? " active" : ""}${leaving === 1 ? " leaving" : ""}${departed === 1 ? " departed" : ""}`} aria-hidden={current !== 1}>
        <div className="eyebrow">Written in the stars</div>
        <div className="photo-frame"><div className="photo" role="img" aria-label="Rohit and Jaya" /></div>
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

      <section className={`slide${current === 2 ? " active" : ""}${leaving === 2 ? " leaving" : ""}${departed === 2 ? " departed" : ""}`} aria-hidden={current !== 2}>
        <div className="celebration">A NEW CHAPTER BEGINS</div>
        <h1 className="big-moment gold">We&apos;re<br />Getting<br />Engaged!</h1>
        <div className="divider" />
        <p className="subtitle">Two hearts, one promise,<br />a lifetime of beautiful memories.</p>
        <div className="rings">♡ &amp; ♡</div>
        <div className="tap">Tap to continue</div>
      </section>

      <section className={`slide${current === 3 ? " active" : ""}${leaving === 3 ? " leaving" : ""}${departed === 3 ? " departed" : ""}`} aria-hidden={current !== 3}>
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

      <section className={`slide${current === 4 ? " active" : ""}${leaving === 4 ? " leaving" : ""}${departed === 4 ? " departed" : ""}`} aria-hidden={current !== 4}>
        <div className="eyebrow">The countdown to forever</div>
        <h2 className="gold">Until we say<br />“Yes!”</h2>
        <p className="subtitle date-subtitle">17 January 2027</p>
        <div className="countdown" aria-label="Countdown to the engagement">
          {countdown ? (
            <>
              <div className="time-box"><strong>{String(countdown.days).padStart(2, "0")}</strong><small>DAYS</small></div>
              <div className="time-box"><strong>{String(countdown.hours).padStart(2, "0")}</strong><small>HOURS</small></div>
              <div className="time-box"><strong>{String(countdown.minutes).padStart(2, "0")}</strong><small>MIN</small></div>
              <div className="time-box"><strong>{String(countdown.seconds).padStart(2, "0")}</strong><small>SEC</small></div>
            </>
          ) : <div className="final-note">Today is our special day! ♡</div>}
        </div>
        <button className="action calendar" type="button" onClick={addToCalendar}>＋ Add to Calendar</button>
        <p className="subtitle presence-note">Your presence will make<br />our special day even more magical.</p>
        <a
          className="action primary"
          href={`https://wa.me/918340172949?text=${encodeURIComponent(rsvpMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          ♡ RSVP ON WHATSAPP
        </a>
        <div className="divider" />
        <p className="final-note">With love, Rohit &amp; Jaya</p>
      </section>

      <div className="card-shade" ref={cardShadeRef} aria-hidden="true" />
    </main>
  );
}
