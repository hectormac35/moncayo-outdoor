import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

async function anadirBota(page: Page) {
  await page.goto("/producto/bota-vignemale-gtx-mujer");
  await page.getByRole("button", { name: "38", exact: true }).click();
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await expect(page.getByRole("dialog", { name: "Carrito" })).toContainText("Bota Vignemale GTX Mujer");
}

async function rellenarEnvio(page: Page) {
  await page.getByLabel("Dirección").fill("Calle del Cierzo 12, 3.º B");
  await page.getByLabel("Código postal").fill("50001");
  await page.getByLabel("Ciudad").fill("Zaragoza");
  await page.getByLabel("Provincia").fill("Zaragoza");
  await page.getByLabel("Teléfono").fill("612 345 678");
}

test("sin sesión, el checkout manda a entrar y luego vuelve", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/cuenta\/entrar\?siguiente=%2Fcheckout/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Entrar");
});

test("el registro valida la contraseña igual que NexusCommerce", async ({ page }) => {
  await page.goto("/cuenta/registro");
  await page.getByLabel("Nombre", { exact: true }).fill("Héctor");
  await page.getByLabel("Apellidos").fill("Prueba");
  await page.getByLabel("Correo electrónico").fill("hector@ejemplo.com");
  await page.getByLabel("Contraseña", { exact: true }).fill("corta");
  await page.getByLabel("Repite la contraseña").fill("otra");
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByText(/La contraseña necesita al menos 10 caracteres/)).toBeVisible();
  await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible();
  await expect(page.getByLabel("Correo electrónico")).toHaveValue("hector@ejemplo.com");
});

test("compra completa: registro, envío, confirmación, mis pedidos y cerrar sesión", async ({ page }) => {
  await anadirBota(page);
  await page.getByRole("link", { name: "Tramitar pedido" }).click();

  // Sin sesión: a «Entrar», y de ahí a crear cuenta.
  await expect(page).toHaveURL(/\/cuenta\/entrar/);
  await page.getByRole("link", { name: "Crea una" }).click();
  await page.getByLabel("Nombre", { exact: true }).fill("Héctor");
  await page.getByLabel("Apellidos").fill("Prueba");
  await page.getByLabel("Correo electrónico").fill("compra@ejemplo.com");
  await page.getByLabel("Contraseña", { exact: true }).fill("Cierzo-2026!");
  await page.getByLabel("Repite la contraseña").fill("Cierzo-2026!");
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  // Vuelve al checkout con el nombre ya puesto.
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByLabel("Nombre", { exact: true })).toHaveValue("Héctor");

  // Errores de envío.
  await page.getByLabel("Código postal").fill("99999");
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  await expect(page.getByText("Escribe un código postal español de 5 cifras.")).toBeVisible();

  await rellenarEnvio(page);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();

  // Confirmación con el importe del servidor.
  await expect(page).toHaveURL(/\/pedido\/[0-9a-f-]{36}\?nuevo=1/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¡Gracias, Héctor!");
  await expect(page.getByRole("main")).toContainText("Talla 38");
  await expect(page.getByRole("main")).toContainText("279,00 €");
  await expect(page.getByRole("main")).toContainText("50001 Zaragoza");

  // El carrito se ha vaciado.
  await expect(page.getByRole("button", { name: "Abrir carrito, 0 artículos" })).toBeVisible();

  // Aparece en «Mis pedidos».
  await page.getByRole("link", { name: "Mis pedidos" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hola, Héctor");
  await expect(page.getByRole("main").getByRole("link", { name: /Pedido/ })).toHaveCount(1);

  // Cerrar sesión: la cuenta vuelve a pedir entrar.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/cuenta");
  await expect(page).toHaveURL(/\/cuenta\/entrar/);
});

test("el servidor no se fía del precio del navegador", async ({ page }) => {
  // Se manipula el carrito guardado para que la bota cueste 1 €.
  await anadirBota(page);
  await page.evaluate(() => {
    const guardado = JSON.parse(localStorage.getItem("moncayo-carrito")!);
    guardado.state.lineas[0].precio = 1;
    localStorage.setItem("moncayo-carrito", JSON.stringify(guardado));
  });

  await page.goto("/cuenta/entrar?siguiente=/checkout");
  await page.getByLabel("Correo electrónico").fill("listo@ejemplo.com");
  await page.getByLabel("Contraseña").fill("cualquiera");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  // El carrito manipulado muestra 1 €, pero el pedido se valora en el servidor.
  await expect(page.getByRole("complementary")).toContainText("1,00 €");

  await page.getByLabel("Apellidos").fill("Pruebas");
  await rellenarEnvio(page);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\//);
  await expect(page.getByRole("main")).toContainText("279,00 €");
  await expect(page.getByRole("main")).not.toContainText("1,00 €");
});
