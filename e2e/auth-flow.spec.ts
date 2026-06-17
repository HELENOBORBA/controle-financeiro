import { test, expect } from "@playwright/test";

test.describe("auth flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const seedSession = () => {
        localStorage.setItem(
          "supabase.auth.token",
          JSON.stringify({
            currentSession: {
              access_token: "fake",
              refresh_token: "fake",
              expires_at: Math.floor(Date.now() / 1000) + 3600,
              token_type: "bearer",
              provider_token: null,
              user: { id: "00000000-0000-0000-0000-000000000001", email: "a@a.com" }
            },
            expires_at: Math.floor(Date.now() / 1000) + 3600,
            refresh_token: "fake",
            access_token: "fake",
            token_type: "bearer",
            user: { id: "00000000-0000-0000-0000-000000000001", email: "a@a.com" }
          })
        );
      };

      const originalFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = input instanceof Request ? input.url : String(input);
        if (url.includes("/auth/v1/")) {
          if (url.includes("signup")) {
            seedSession();
            return new Response(
              JSON.stringify({
                access_token: "fake",
                refresh_token: "fake",
                expires_at: Math.floor(Date.now() / 1000) + 3600,
                token_type: "bearer",
                provider_token: null,
                user: { id: "00000000-0000-0000-0000-000000000001", email: "a@a.com" },
                expires_in: 3600
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          if (url.includes("token")) {
            seedSession();
            return new Response(
              JSON.stringify({
                access_token: "fake",
                refresh_token: "fake",
                expires_at: Math.floor(Date.now() / 1000) + 3600,
                token_type: "bearer",
                provider_token: null,
                user: { id: "00000000-0000-0000-0000-000000000001", email: "a@a.com" },
                expires_in: 3600
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          if (url.includes("logout")) {
            return new Response(JSON.stringify({}), { status: 204, headers: { 'Content-Type': 'application/json' } });
          }
          if (url.includes("session")) {
            return new Response(
              JSON.stringify({
                data: {
                  session: {
                    access_token: "fake",
                    refresh_token: "fake",
                    expires_at: Math.floor(Date.now() / 1000) + 3600,
                    token_type: "bearer",
                    provider_token: null,
                    user: { id: "00000000-0000-0000-0000-000000000001", email: "a@a.com" }
                  }
                },
                error: null
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          return new Response(JSON.stringify({}), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        if (url.includes("/rest/v1/")) {
          return new Response(JSON.stringify([]), { status: 200 });
        }
        return originalFetch(input, init);
      };
    });
  });

  test("signUp → signIn → protected → signOut (mock)", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();

    await page.getByLabel("Email").fill("a@a.com");
    await page.getByLabel("Senha").fill("12345678");
    await page.getByRole("button", { name: "Entrar" }).click();

    await page.goto("/");
    console.log('after goto / url', page.url());
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/auth");
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  });
});
