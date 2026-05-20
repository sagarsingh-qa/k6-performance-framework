export async function login(page, baseURL, username, password) {

  await page.goto(baseURL);

  const email = page.locator("//input[@formcontrolname='email']");
  const btn_continue = page.locator("//span[contains(text(),'Continue')]/..");
  const passwordInput = page.locator('[name="Password"]');
  const btn_login = page.locator("[name='button']");

  await email.fill(username);
  await btn_continue.click();

  await passwordInput.waitFor();
  await passwordInput.fill(password);

  await btn_login.click();

  // 🔥 WAIT FOR ACTUAL APP LOAD
  await page.waitForURL('**/case-management/**', { timeout: 60000 });
}