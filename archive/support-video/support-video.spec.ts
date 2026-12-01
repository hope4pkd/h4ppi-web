// Archived from client/e2e/public.spec.ts. Paste back into that file when the video returns.
import { expect, test } from "@playwright/test";

const youtubeHosts = /youtube|ytimg|doubleclick/;

test("the support video asks before it loads YouTube when the reader has not allowed it", async ({ page }) => {
  const youtubeRequests: string[] = [];
  page.on("request", (request) => {
    if (youtubeHosts.test(new URL(request.url()).hostname)) youtubeRequests.push(request.url());
  });
  await page.goto("/support");
  await page.getByRole("button", { name: "Decline all" }).click();
  const play = page.getByRole("button", { name: /^Play video: / });
  await play.scrollIntoViewIfNeeded();
  await play.click();

  // Pressing play is not consent: the frame asks, and still nothing has gone to YouTube.
  await expect(page.getByText("This video plays from YouTube")).toBeVisible();
  await expect(page.getByRole("link", { name: "Watch on YouTube" })).toHaveAttribute("href", /^https:\/\/www\.youtube\.com\/watch\?v=/);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(youtubeRequests).toEqual([]);

  await page.getByRole("button", { name: "Allow and play" }).click();
  await expect(page.locator('iframe[src^="https://www.youtube-nocookie.com/embed/"]')).toHaveCount(1);
  // Allowing one video grants video only, never Google measurement.
  expect(await page.evaluate(() => window.localStorage.getItem("hope4pkd-consent"))).toBe("video");
});

test("the support video plays on the first press once the reader allows all", async ({ page }) => {
  const youtubeRequests: string[] = [];
  page.on("request", (request) => {
    if (youtubeHosts.test(new URL(request.url()).hostname)) youtubeRequests.push(request.url());
  });
  await page.goto("/support");
  await page.getByRole("button", { name: "Accept all" }).click();
  const play = page.getByRole("button", { name: /^Play video: / });
  await play.scrollIntoViewIfNeeded();
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(youtubeRequests).toEqual([]);

  await play.click();
  await expect(page.locator('iframe[src^="https://www.youtube-nocookie.com/embed/"]')).toHaveCount(1);
});
