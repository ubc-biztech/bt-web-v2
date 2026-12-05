import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAuthHref,
  getLoginRedirect,
  isEventOnboardingDeferredPath,
} from "./url";

const destination = "/companion/product%2B/2026/submission/?tab=video#preview";
const oauthState = (path: string) =>
  `nonce-${Buffer.from(path).toString("hex")}`;

test("login preserves the original return path including query and hash", () => {
  assert.equal(getLoginRedirect(destination, undefined), destination);
  assert.equal(
    getLoginRedirect([destination, "/profile"], undefined),
    destination,
  );
  assert.equal(getLoginRedirect(undefined, undefined), "/");
});

test("Google OAuth custom state takes priority over the redirect parameter", () => {
  assert.equal(
    getLoginRedirect("/profile", oauthState(destination)),
    destination,
  );
  assert.equal(
    getLoginRedirect("/profile", [oauthState(destination), "ignored"]),
    destination,
  );
});

test("missing or malformed OAuth custom state falls back to the return parameter", () => {
  for (const state of [
    "nonce",
    "nonce-",
    "nonce-abc",
    "nonce-not-hex",
    "nonce-zz",
  ]) {
    assert.equal(getLoginRedirect(destination, state), destination, state);
  }
});

test("login rejects unsafe destinations from query parameters and OAuth state", () => {
  for (const unsafe of [
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/profile\nLocation: https://example.com",
    "profile",
  ]) {
    assert.equal(getLoginRedirect(unsafe, undefined), "/");
    assert.equal(getLoginRedirect(destination, oauthState(unsafe)), "/");
  }
});

test("buildAuthHref preserves safe non-root redirects and drops root or unsafe ones", () => {
  assert.equal(
    buildAuthHref("/register", "/event/blueprint/2027/register"),
    "/register?redirect=%2Fevent%2Fblueprint%2F2027%2Fregister",
  );
  assert.equal(
    buildAuthHref("/login", "/event/blueprint/2027/register?step=1#top"),
    "/login?redirect=%2Fevent%2Fblueprint%2F2027%2Fregister%3Fstep%3D1%23top",
  );
  assert.equal(buildAuthHref("/register", "/"), "/register");
  assert.equal(buildAuthHref("/login", undefined), "/login");
  assert.equal(buildAuthHref("/register", "https://evil.example"), "/register");
  assert.equal(buildAuthHref("/login", "//evil.example/event"), "/login");
});

test("isEventOnboardingDeferredPath only defers BluePrint 2027 attendee pages", () => {
  for (const deferred of [
    "/event/blueprint/2027",
    "/event/blueprint/2027/",
    "/event/blueprint/2027/register",
    "/event/blueprint/2027/register/",
    "/event/blueprint/2027/register/success",
    "/event/blueprint/2027/register/success?isApplicationBased=true",
    "/event/blueprint/2027/register#form",
  ]) {
    assert.equal(isEventOnboardingDeferredPath(deferred), true, deferred);
  }

  for (const nonDeferred of [
    undefined,
    "/",
    "/event",
    "/event/blueprint",
    "/events",
    "/events/blueprint",
    "/event-other",
    "/profile",
    "/event/blueprint/2026/register",
    "/event/product%2B/2026/register",
    "/event/blueprint/2027/register/partner",
    "/event/blueprint/2027/qa",
    "/event/blueprint/2027/feedback",
    "/event/blueprint/2027/feedback/attendee",
    "/membership?redirect=%2Fevent%2Fblueprint%2F2027%2Fregister",
    "/onboarding?redirect=%2Fevent%2Fblueprint%2F2027%2Fregister",
    "https://evil.example/event/blueprint/2027",
    "//evil.example/event/blueprint/2027",
  ]) {
    assert.equal(
      isEventOnboardingDeferredPath(nonDeferred),
      false,
      String(nonDeferred),
    );
  }
});
