import { account, db, expect, KEYS, state, test, TURKISH } from "./kit";

test.beforeAll(() => db("delete from rate_limits").then(() => {}));

for (const key of KEYS) test(`sign in as ${key}`, async ({ page }) => {
  const a = account(key), [q, user, password, go] = TURKISH.includes(key) ? ["?lang=tr", /^Kullanıcı adı/, "Şifre", "Giriş yap"] : ["", /^Username/, "Password", "Sign in"];
  await page.goto(`${a.area}/login${q}`); await page.getByLabel(user).fill(a.username); await page.getByLabel(password).fill(a.password); await page.getByRole("button", { name: go }).click();
  await expect(page).toHaveURL(new RegExp(`${a.area}$`)); await page.context().storageState({ path: state(key) });
});
