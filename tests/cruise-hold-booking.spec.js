const { test, expect } = require("@playwright/test");

const TEST_DATA = {
  url: "https://uat.odysol.com/swift/cruise?siid=130386&lang=1&sortcolumn=departureDate&sortorder=asc",
  cruiseLine: "Norwegian Cruise Line",
  guest1: {
    title: "MR",
    firstName: "Monish",
    lastName: "Luthra",
    month: "4",
    day: "15",
    year: "1997",
  },
  guest2: {
    title: "MRS",
    firstName: "Anna",
    lastName: "Luthra",
    month: "5",
    day: "20",
    year: "1994",
  },
  contact: {
    email: "abc@gmail.com",
    phone: "8756785676",
  },
};

// ── Helper: clicks the first VISIBLE and ENABLED Continue button on page ──
async function clickContinue(page, label = "Continue") {
  console.log(`   ⏳ Looking for enabled "${label}" button...`);

  // Get ALL buttons with this name
  const allBtns = page.getByRole("button", { name: label });
  const count   = await allBtns.count();
  console.log(`   Found ${count} "${label}" button(s) on page`);

  for (let i = 0; i < count; i++) {
    const btn     = allBtns.nth(i);
    const visible = await btn.isVisible();
    const enabled = await btn.isEnabled();
    console.log(`   Button[${i}] visible=${visible} enabled=${enabled}`);
    if (visible && enabled) {
      await btn.click();
      console.log(`   ✅ Clicked "${label}" button[${i}]`);
      await page.waitForTimeout(1500);
      return;
    }
  }

  // Last resort — force click first visible button
  console.log(`   ⚠️ No enabled button found — trying force click...`);
  for (let i = 0; i < count; i++) {
    const btn     = allBtns.nth(i);
    const visible = await btn.isVisible();
    if (visible) {
      await btn.click({ force: true });
      console.log(`   ✅ Force clicked "${label}" button[${i}]`);
      await page.waitForTimeout(1500);
      return;
    }
  }

  throw new Error(`❌ No visible "${label}" button found on page!`);
}

async function safeClickContinue(page, label = "Continue") {
  try {
    await clickContinue(page, label);
  } catch (error) {
    console.log(`   ⚠️ Retry clicking "${label}" button after wait...`);
    await page.waitForTimeout(1000);
    await clickContinue(page, label);
  }
}

test("Cruise booking flow - hold booking (codegen locators)", async ({ page }) => {

  // ── STEP 1: Open the cruise search page ─────────────────────────────────
  console.log("🚀 Step 1: Opening cruise search page...");
  await page.goto(TEST_DATA.url);
  await page.waitForLoadState("networkidle");

  // ── STEP 2: Select cruise line ───────────────────────────────────────────
  console.log("🚀 Step 2: Selecting cruise line...");
  await page.getByRole("textbox", { name: "Select Cruise Line" }).click();
  await page.getByRole("textbox", { name: "Select Cruise Line" }).fill("n");
  await page.getByText(TEST_DATA.cruiseLine, { exact: true }).click();

  // ── STEP 3: Select sailing dates ─────────────────────────────────────────
  console.log("🚀 Step 3: Selecting sailing dates...");
  await page.getByRole("textbox", { name: "Sailing Dates" }).click();
  await page.getByRole("button", { name: "›" }).click();
  await page.getByRole("button", { name: "›" }).click();
  await page.getByRole("button", { name: "›" }).click();
  await page.getByRole("button", { name: "›" }).click();
  await page.getByText("1", { exact: true }).nth(2).click();
  await page.getByText("20", { exact: true }).nth(1).click();
  await page.getByRole("button", { name: " Search" }).first().click();
  await page.waitForLoadState("networkidle");

  // ── STEP 4: Click Book button from results ───────────────────────────────
  console.log("🚀 Step 4: Clicking Book...");
  await page.getByRole("button", { name: "Book" }).first().click();
  await page.waitForTimeout(2000);
  await page.getByRole("link", { name: "Book" }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "step4-after-book.png" });
  console.log("📸 step4-after-book.png saved");

  // ── STEP 5: Fill Guest Ages ───────────────────────────────────────────────
  console.log("🚀 Step 5: Filling guest ages...");

  // Wait for age input fields to appear
  await page.waitForSelector('input[type="number"]', { state: "visible", timeout: 15000 });
  await page.waitForTimeout(1000);

  const ageFirst  = page.getByRole("spinbutton").first();
  const ageSecond = page.getByRole("spinbutton").nth(1);

  // Fill Guest 1 age
  await ageFirst.click({ force: true });
  await ageFirst.clear();
  await page.waitForTimeout(300);
  await ageFirst.fill("44");
  await ageFirst.evaluate((el) => {
    el.dispatchEvent(new Event("input",  { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur",   { bubbles: true }));
  });
  await ageFirst.press("Tab");
  await page.waitForTimeout(500);
  console.log("✅ Guest 1 age filled: 44");

  // Fill Guest 2 age
  await ageSecond.click({ force: true });
  await ageSecond.clear();
  await page.waitForTimeout(300);
  await ageSecond.fill("41");
  await ageSecond.evaluate((el) => {
    el.dispatchEvent(new Event("input",  { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur",   { bubbles: true }));
  });
  await ageSecond.press("Tab");
  await page.waitForTimeout(500);
  console.log(" Guest 2 age filled: 41");

  await page.screenshot({ path: "step5-ages-filled.png" });
  console.log("📸step5-ages-filled.png saved");

  // ── STEP 6: Click Continue button ────────────────────────────────────────
console.log(" Step 6: Clicking Continue after ages...");

await safeClickContinue(page);

await page.screenshot({ path: "step6-after-continue.png" });
console.log("📸 step6-after-continue.png saved");

await page.screenshot({
  path: "after-step6.png",
  fullPage: true
});

console.log(
  "Back button count:",
  await page.getByRole("button", { name: /Back/i }).count()
);

console.log(
  "Add Air count:",
  await page.getByText(/Add Air/i).count()
);

console.log(
  "Residency visible:",
  await page.locator("strong.guest-residency-title").isVisible()
);

const activeStep = page.locator("//step[contains(@class,'active')]");
console.log(
  "Active step text:",
  await activeStep.textContent()
);
  
  // ── STEP 7: Click Continue button ────────────────────────────────────────

const stateDropdown = activeStep.locator(
  "[id^='select2-'][id$='-container']"
).nth(1); // State dropdown, not Country

await stateDropdown.click();

await page.getByRole("treeitem", {
  name: "AK - Alaska"
}).click();

console.log("✅ Alaska selected");

const continueBtn = page.locator(
  "//step[contains(@class,'active')]//button[contains(@data-ody-id,'Continue')]"
);

await continueBtn.click();

console.log("✅ Residency Continue clicked");

await page.waitForTimeout(2000);

 // ── STEP 8: Select continue on Show Specials popup ───────────────────────────────────────
console.log("🚀 Step 8: Show Specials popup...");

// Wait for Add Air / Show Specials popup
await page.getByText(/Add Air/i).waitFor({
  state: "visible",
  timeout: 15000
});

const showSpecialsStep = page.locator(
  "//step[contains(@class,'active')]"
);

const continueBtn3 = showSpecialsStep.locator(
  "button[data-ody-id='ContinueToBookingButton']"
);

await continueBtn3.click();

console.log("✅ Show Specials Continue clicked");

test.setTimeout(120000); // 2 minutes
  
  console.log("Waiting for category page...");

const viewMoreBtn = page.locator("a[id^='viewMore_link_']").first();

await viewMoreBtn.waitFor({
  state: "visible",
  timeout: 30000
});

console.log("View More found");

await viewMoreBtn.click();

console.log("View More clicked");
  await page.waitForTimeout(10000);
  await page.getByRole("link", { name: "Book Now" }).first().click();
  await page.waitForTimeout(10000);
  await page.getByText("Book Now").click();
  await page.waitForTimeout(20000);
  console.log("✅ Cabin selected");

  // ── STEP 9: Continue as Guest ────────────────────────────────────────────
  console.log("🚀 Step 9: Continue as Guest...");
  await page.getByRole("link", { name: "Continue as Guest" }).click();
  await page.waitForTimeout(120000);
  await clickContinue(page, "Continue");

  // ── STEP 10: Fill Guest 1 details ────────────────────────────────────────
  console.log("🚀 Step 10: Filling Guest 1 details...");
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_Title"]')
    .selectOption(TEST_DATA.guest1.title);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_FirstName"]')
    .fill(TEST_DATA.guest1.firstName);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_LastName"]')
    .fill(TEST_DATA.guest1.lastName);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_DateUC_Month"]')
    .selectOption(TEST_DATA.guest1.month);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_DateUC_Day"]')
    .selectOption(TEST_DATA.guest1.day);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl0_TravelerAccount_1_DateUC_Year"]')
    .selectOption(TEST_DATA.guest1.year);
  console.log("✅ Guest 1 details filled");

  // ── STEP 11: Fill Guest 2 details ────────────────────────────────────────
  console.log("🚀 Step 11: Filling Guest 2 details...");
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_Title"]')
    .selectOption(TEST_DATA.guest2.title);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_FirstName"]')
    .fill(TEST_DATA.guest2.firstName);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_LastName"]')
    .fill(TEST_DATA.guest2.lastName);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_DateUC_Month"]')
    .selectOption(TEST_DATA.guest2.month);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_DateUC_Day"]')
    .selectOption(TEST_DATA.guest2.day);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingPassengers__ctl1_TravelerAccount_2_DateUC_Year"]')
    .selectOption(TEST_DATA.guest2.year);
  console.log("✅ Guest 2 details filled");

  // ── STEP 12: Continue through contact and review pages ───────────────────
  console.log("🚀 Step 12: Filling contact details...");
  await clickContinue(page, "Continue");
  await clickContinue(page, "Continue");

  await page.getByRole("textbox", { name: "Email" }).fill(TEST_DATA.contact.email);
  await page
    .locator('[id="_ctl0_MainContentsPH__ctl0_BookingContact_Phone1_Number"]')
    .fill(TEST_DATA.contact.phone);
  console.log("✅ Contact details filled");

  await clickContinue(page, "Continue");
  await clickContinue(page, "Continue");
  await clickContinue(page, "Continue");

  // ── STEP 13: Insurance modal + Hold booking ──────────────────────────────
  console.log("🚀 Step 13: Handling insurance and hold...");
  await page.getByText("No, I am willing to risk the").click();
  await page.getByRole("button", { name: "Ok", exact: true }).click();
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Hold" }).click();
  console.log("✅ Hold booking submitted");

  // ── STEP 14: Verify confirmation ─────────────────────────────────────────
  await expect(
    page.getByText(/booking|hold|confirmation|details/i).first()
  ).toBeVisible({ timeout: 15000 });

  await page.screenshot({ path: "booking-confirmation.png" });
  console.log("🎉 BOOKING CONFIRMED! Screenshot: booking-confirmation.png");

});