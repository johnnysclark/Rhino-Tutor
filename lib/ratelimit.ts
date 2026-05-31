import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let _redis: Redis | null = null;

function redis(): Redis {
  if (_redis) return _redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set");
  }
  _redis = new Redis({ url, token });
  return _redis;
}

let _perIpHour: Ratelimit | null = null;
let _perIpDay: Ratelimit | null = null;
let _perSessionDay: Ratelimit | null = null;

export function perIpHour() {
  if (!_perIpHour) {
    _perIpHour = new Ratelimit({
      redis: redis(),
      limiter: Ratelimit.slidingWindow(40, "1 h"),
      analytics: false,
      prefix: "rt:ip:h",
    });
  }
  return _perIpHour;
}

export function perIpDay() {
  if (!_perIpDay) {
    _perIpDay = new Ratelimit({
      redis: redis(),
      limiter: Ratelimit.slidingWindow(200, "1 d"),
      analytics: false,
      prefix: "rt:ip:d",
    });
  }
  return _perIpDay;
}

export function perSessionDay() {
  if (!_perSessionDay) {
    _perSessionDay = new Ratelimit({
      redis: redis(),
      limiter: Ratelimit.slidingWindow(150, "1 d"),
      analytics: false,
      prefix: "rt:sid:d",
    });
  }
  return _perSessionDay;
}

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
