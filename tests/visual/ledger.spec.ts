import { expect, test } from "@playwright/test";
import { checkScreen, freezeClock, mockServerFns, seedAdminSession, settle } from "./mock";
import { LEDGER_JOBS } from "./fixtures";

const NAV = "nav.l-nav, .l-nav";

test.describe("Ledger (parked)", () => {
  test.beforeEach(async ({ page }) => {
    await freezeClock(page);
    await mockServerFns(page);
    await seedAdminSession(page);
  });

  for (const path of ["/ledger", "/ledger/jobs", "/ledger/leads", "/ledger/calendar", "/ledger/jobs/parked-job"]) {
    test(`${path} redirects to admin`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin$/);
    });
  }


  test.skip("jobs list", async ({ page }) => {
    await page.goto("/ledger/jobs");
    await checkScreen(page, { name: "ledger-jobs", scope: ".ledger-scope", nav: NAV });
  });

  test.skip("job detail", async ({ page }) => {
    await page.goto(`/ledger/jobs/${LEDGER_JOBS[0].id}`);
    // The activation panel loads asynchronously; wait for it so the shot is stable.
    await page.getByRole("button", { name: /^activate job$/i }).waitFor();
    await checkScreen(page, { name: "ledger-job-detail", scope: ".ledger-scope" });
  });

  test.skip("new job wizard - step 1", async ({ page }) => {
    await page.goto("/ledger/jobs/new");
    await settle(page);
    await checkScreen(page, { name: "ledger-job-wizard-1", scope: ".ledger-scope" });
  });
});
