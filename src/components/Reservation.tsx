import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";
import HeroArtwork from "./HeroArtwork";

const OPEN_AT = Date.parse(siteConfig.reservationOpenAt);
const CLOSE_AT = Date.parse(siteConfig.reservationCloseAt);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type ReservationStatus = {
  open: boolean;
  open_at: string;
  close_at: string;
  server_time: string;
  duration_days: number;
  count: number;
  signed_in: boolean;
  account: {
    name: string;
    email: string;
    subject: string;
  } | null;
  reserved: boolean;
  reserved_at: string | null;
  csrf: string | null;
  login_path: string | null;
};

export function reservationCountdown(now: number, target = OPEN_AT) {
  const remaining = Math.max(0, target - now);
  return {
    open: now >= OPEN_AT,
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
  };
}

function accountLabel(status: ReservationStatus) {
  const account = status.account;
  if (!account) return "";
  return account.name || account.email || account.subject;
}

export default function Reservation() {
  const { locale, pick } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  const [status, setStatus] = useState<ReservationStatus | null>(null);
  const [serverOffset, setServerOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const loadStatus = async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/reservation/api/status", {
        cache: "no-store",
        credentials: "same-origin",
        signal,
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const next = (await response.json()) as ReservationStatus;
      setStatus(next);
      setServerOffset(Date.parse(next.server_time) - Date.now());
      setMessage("");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage(
        pick({
          zh: "暂时无法同步预约状态，请稍后刷新。",
          en: "Reservation status could not be refreshed. Try again shortly.",
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void loadStatus(controller.signal);
    const poll = window.setInterval(() => void loadStatus(), 30_000);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      controller.abort();
      window.clearInterval(poll);
      window.clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("auth_error");
    if (!authError) return;
    const errors: Record<string, { zh: string; en: string }> = {
      not_open: {
        zh: "预约尚未开放。",
        en: "Reservations are not open yet.",
      },
      sign_in_failed: {
        zh: "登录未完成，请重新尝试。",
        en: "Sign-in did not complete. Please try again.",
      },
      not_eligible: {
        zh: "当前账号无法完成登录，请确认账号状态。",
        en: "This account cannot complete sign-in. Check its status.",
      },
      service_unavailable: {
        zh: "登录服务暂时不可用，请稍后重试。",
        en: "The sign-in service is temporarily unavailable.",
      },
    };
    setMessage(pick(errors[authError] ?? errors.service_unavailable));
  }, [locale, pick]);

  const serverNow = now + serverOffset;
  const openAt = status ? Date.parse(status.open_at) : OPEN_AT;
  const closeAt = status ? Date.parse(status.close_at) : CLOSE_AT;
  const isOpen = status?.open ?? (serverNow >= openAt && serverNow < closeAt);
  const isClosed = serverNow >= closeAt;
  const target = isOpen ? closeAt : openAt;
  const countdown = reservationCountdown(serverNow, target);
  const reserved = Boolean(status?.reserved);
  const signedIn = Boolean(status?.signed_in);
  const disabled = loading || submitting || !isOpen || isClosed || reserved;

  const units = [
    { value: countdown.days, label: pick({ zh: "天", en: "days" }) },
    { value: countdown.hours, label: pick({ zh: "时", en: "hours" }) },
    { value: countdown.minutes, label: pick({ zh: "分", en: "minutes" }) },
    { value: countdown.seconds, label: pick({ zh: "秒", en: "seconds" }) },
  ];

  const buttonLabel = reserved
    ? pick({ zh: "已预约", en: "Reserved" })
    : isClosed
      ? pick({ zh: "预约已结束", en: "Reservations closed" })
      : !isOpen
        ? pick({ zh: "立即预约", en: "Reserve now" })
        : loading
          ? pick({ zh: "正在同步", en: "Syncing" })
          : signedIn
            ? pick({ zh: "立即预约", en: "Reserve now" })
            : pick({ zh: "登录后预约", en: "Sign in to reserve" });

  const reserve = async () => {
    if (!isOpen || isClosed || reserved || submitting) return;
    if (!signedIn) {
      window.location.assign(status?.login_path ?? "/reservation/api/auth/start");
      return;
    }
    if (!status?.csrf) {
      setMessage(
        pick({
          zh: "登录状态已失效，请重新登录。",
          en: "Your session has expired. Sign in again.",
        }),
      );
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/reservation/api/reserve", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "X-Prima-CSRF": status.csrf,
        },
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        count?: number;
        already_reserved?: boolean;
      };
      if (!response.ok) {
        if (body.error === "sign_in_required") {
          window.location.assign(
            status.login_path ?? "/reservation/api/auth/start",
          );
          return;
        }
        throw new Error(body.error ?? `reserve ${response.status}`);
      }
      setStatus((current) =>
        current
          ? {
              ...current,
              count: body.count ?? current.count,
              reserved: true,
              reserved_at: new Date().toISOString(),
            }
          : current,
      );
      setMessage(
        body.already_reserved
          ? pick({
              zh: "这个账号已经预约过了。",
              en: "This account has already reserved.",
            })
          : pick({
              zh: "预约成功，我们会在公测开放时通知你。",
              en: "Reservation complete. We will notify you when the beta opens.",
            }),
      );
    } catch {
      setMessage(
        pick({
          zh: "预约提交失败，请稍后重试。",
          en: "The reservation could not be submitted. Please retry.",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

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
              <p>
                {isClosed
                  ? pick({ zh: "预约已经结束", en: "Reservations are closed" })
                  : isOpen
                    ? pick({ zh: "距离预约结束还有", en: "Reservation window closes in" })
                    : pick({ zh: "距离公测预约开放还有", en: "Reservation opens in" })}
              </p>
              <span className={isOpen && !isClosed ? "reservation-state is-open" : "reservation-state"}>
                {reserved
                  ? pick({ zh: "已预约", en: "Reserved" })
                  : isClosed
                    ? pick({ zh: "已结束", en: "Closed" })
                    : isOpen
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
              <button
                className="reservation-reserve-button"
                type="button"
                disabled={disabled}
                aria-describedby="reservation-open-date"
                onClick={() => void reserve()}
              >
                {buttonLabel}
              </button>
              <p className="reservation-open-date" id="reservation-open-date">
                {isOpen || isClosed ? (
                  <>
                    {isClosed
                      ? pick({ zh: "已于 ", en: "Closed on " })
                      : pick({ zh: "截止至 ", en: "Closes " })}
                    <time dateTime={status?.close_at ?? siteConfig.reservationCloseAt}>
                      {pick(siteConfig.reservationCloseLabel)}
                    </time>
                    <span> · UTC+8</span>
                    {isClosed ? pick({ zh: " 结束", en: "" }) : null}
                  </>
                ) : (
                  <>
                    <time dateTime={status?.open_at ?? siteConfig.reservationOpenAt}>
                      {pick(siteConfig.reservationOpenLabel)}
                    </time>
                    <span> · UTC+8</span>
                  </>
                )}
              </p>
            </div>

            {isOpen || isClosed ? (
              <div className="reservation-live-state" id="reservation-live-state" aria-live="polite">
                <p className="reservation-count">
                  <strong>{status?.count ?? "—"}</strong>
                  <span>{pick({ zh: "人已预约", en: "reservations" })}</span>
                </p>
                {signedIn ? (
                  <p className="reservation-account">
                    {pick({ zh: "当前账号", en: "Signed in as" })} · {accountLabel(status!)}
                  </p>
                ) : null}
                {message ? <p className="reservation-message">{message}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
