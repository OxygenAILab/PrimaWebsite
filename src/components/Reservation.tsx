import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";
import HeroArtwork from "./HeroArtwork";

const OPEN_AT = Date.parse(siteConfig.reservationOpenAt);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

//G itH ub@OxygenAILab | Oxy genAILab@Starsai lsClover
export function reservationCountdown(now: number) {
  const remaining = Math.max(0, OPEN_AT - now);
  return {
    open: remaining === 0,
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
  };
}

export default function Reservation() {
  const { locale, pick } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  const countdown = reservationCountdown(now);

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  const units = [
    { value: countdown.days, label: pick({ zh: "天", en: "days" }) },
    { value: countdown.hours, label: pick({ zh: "时", en: "hours" }) },
    { value: countdown.minutes, label: pick({ zh: "分", en: "minutes" }) },
    { value: countdown.seconds, label: pick({ zh: "秒", en: "seconds" }) },
  ];

  return (
    <main id="main" className="reservation-page">
      <section className="reservation-hero" aria-labelledby="reservation-title">
        <HeroArtwork />
        <div className="container reservation-grid">
          <div className="reservation-copy">
            <p className="reservation-kicker">
              {pick({ zh: "Prima 公测预约", en: "Prima public beta" })}
            </p>
            <h1 id="reservation-title">
              {locale === "zh" ? (
                <>
                  <span>超能干，</span>
                  <span>超懂你的</span>
                  <span>超级生产力智能体。</span>
                </>
              ) : (
                <>
                  <span>Extra capable.</span>
                  <span>Extra attuned.</span>
                  <span>Your super-productive agent.</span>
                </>
              )}
            </h1>
          </div>

          <div className="reservation-control">
            <div className="reservation-clock-head">
              <p>{pick({ zh: "距离公测预约开放还有", en: "Reservation opens in" })}</p>
              <span className={countdown.open ? "reservation-state is-open" : "reservation-state"}>
                {countdown.open
                  ? pick({ zh: "预约已开放", en: "Reservations open" })
                  : pick({ zh: "等待开放", en: "Scheduled" })}
              </span>
            </div>

            <div className="reservation-countdown" role="timer" aria-live="off">
              {units.map((unit) => (
                <div className="reservation-time-unit" key={unit.label}>
                  <strong>{String(unit.value).padStart(2, "0")}</strong>
                  <small>{unit.label}</small>
                </div>
              ))}
            </div>

            <div className="reservation-actions">
              {/* G itHub@OxygenAILab | Oxy genAILab@Starsail sClover */}
              {countdown.open ? (
                <a
                  className="reservation-reserve-button"
                  href={siteConfig.reservationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {pick({ zh: "立即预约", en: "Reserve now" })}
                </a>
              ) : (
                <button
                  className="reservation-reserve-button"
                  type="button"
                  disabled
                  aria-describedby="reservation-open-date"
                >
                  {pick({ zh: "立即预约", en: "Reserve now" })}
                </button>
              )}
              <p className="reservation-open-date" id="reservation-open-date">
                <time dateTime={siteConfig.reservationOpenAt}>
                  {pick(siteConfig.reservationOpenLabel)}
                </time>
                <span> · UTC+8</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
