const HTTPS_PROTOCOL = "https:";

export function isHttpsUrl(value: string) {
  return URL.canParse(value) && new URL(value).protocol === HTTPS_PROTOCOL;
}
