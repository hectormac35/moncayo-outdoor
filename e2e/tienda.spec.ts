import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// La mayoría de pruebas van con «reducir movimiento» para no esperar a las animaciones.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.describe("Portada", () => {
  test("muestra la marca, la portada y las secciones de hombre y mujer", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Moncayo Outdoor/);
    await expect(page.getByRole("link", { name: "Moncayo Outdoor, inicio" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Hecho para");

    const secciones = page.getByRole("region", { name: "Comprar por sección" });
    await expect(secciones.getByRole("link", { name: /Hombre/ })).toHaveAttribute("href", "/productos?genero=Hombre");
    await expect(secciones.getByRole("link", { name: /Mujer/ })).toHaveAttribute("href", "/productos?genero=Mujer");
  });

  test("no tiene errores de accesibilidad graves", async ({ page }) => {
    await page.goto("/");
    const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const graves = resultado.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(graves.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe("Catálogo", () => {
  test("filtra por sección: en Mujer no aparece ropa de hombre", async ({ page }) => {
    await page.goto("/productos?genero=Mujer");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/mujer/i);

    const tarjetas = page.locator("article");
    await expect(tarjetas.first()).toBeVisible();
    await expect(tarjetas.filter({ hasText: "Hombre" })).toHaveCount(0);
    await expect(tarjetas.filter({ hasText: "Mujer" }).first()).toBeVisible();
  });

  test("el buscador encuentra productos y deja la búsqueda en la URL", async ({ page }) => {
    await page.goto("/productos");
    const buscador = page.getByLabel("Buscar");
    await buscador.fill("aneto");
    await buscador.press("Enter");

    await expect(page).toHaveURL(/q=aneto/);
    await expect(page.getByRole("link", { name: /Chaqueta Aneto/ }).first()).toBeVisible();
  });

  test("cambiar de sección en el formulario actualiza la URL", async ({ page }) => {
    await page.goto("/productos");
    await page.getByRole("complementary", { name: "Filtros" }).getByText("Hombre", { exact: true }).click();
    await expect(page).toHaveURL(/genero=Hombre/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/hombre/i);
  });
});

test.describe("Compra", () => {
  test("pide la talla, añade al carrito y el carrito se guarda al recargar", async ({ page }) => {
    await page.goto("/producto/bota-vignemale-gtx-mujer");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bota Vignemale GTX Mujer");

    // Sin talla elegida, avisa.
    await page.getByRole("button", { name: "Añadir al carrito" }).click();
    await expect(page.getByRole("main").getByRole("alert")).not.toBeEmpty();

    await page.getByRole("button", { name: "38", exact: true }).click();
    await page.getByRole("button", { name: "Añadir al carrito" }).click();

    const carrito = page.getByRole("dialog", { name: "Carrito" });
    await expect(carrito).toContainText("Bota Vignemale GTX Mujer");
    await expect(carrito).toContainText("Talla 38");
    await expect(carrito).toContainText("279,00 €");

    await page.reload();
    await expect(page.getByRole("button", { name: "Abrir carrito, 1 artículo" })).toBeVisible();
  });

  test("en la página del carrito, cambiar la cantidad recalcula el total", async ({ page }) => {
    await page.goto("/producto/bota-vignemale-gtx-mujer");
    await page.getByRole("button", { name: "38", exact: true }).click();
    await page.getByRole("button", { name: "Añadir al carrito" }).click();

    await page.goto("/carrito");
    const principal = page.getByRole("main");
    await principal.getByRole("button", { name: "Añadir una unidad" }).click();
    // 2 × 279 € = 558 €; con más de 100 € el envío es gratis.
    await expect(principal).toContainText("558,00 €");
    await expect(principal).toContainText("Gratis");
  });
});

test("una página que no existe muestra el 404 de la marca y no se indexa", async ({ page }) => {
  // La ficha se envía en streaming: la primera vez la respuesta ya ha salido con 200 cuando se
  // descubre que el producto no existe, y Next.js añade «noindex» para que no se indexe.
  // Con la respuesta ya en caché contesta 404. Las dos cosas son correctas.
  const respuesta = await page.goto("/producto/no-existe");
  expect([200, 404]).toContain(respuesta?.status());
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText("Te has salido del sendero")).toBeVisible();
  await page.getByRole("link", { name: "Volver al catálogo" }).click();
  await expect(page).toHaveURL(/\/productos/);
});

test.describe("Efectos de scroll", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("el titular de la escena de capas sube al hacer scroll", async ({ page, isMobile }) => {
    test.skip(isMobile, "Se comprueba en escritorio");
    await page.goto("/");
    const escena = page.getByRole("region", { name: "Del valle a la cumbre" });
    const titular = page.locator("[data-titular-capas]");

    await escena.scrollIntoViewIfNeeded();
    const altoEscena = await escena.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), altoEscena);
    await page.waitForTimeout(800);
    const antes = await titular.evaluate((e) => e.getBoundingClientRect().top);

    await page.evaluate((y) => window.scrollTo(0, y + 900), altoEscena);
    await expect.poll(() => titular.evaluate((e) => e.getBoundingClientRect().top)).toBeLessThan(antes - 100);
  });

  test("con «reducir movimiento» no se activa el scroll suave", async ({ browser }) => {
    const contexto = await browser.newContext({ reducedMotion: "reduce" });
    const pagina = await contexto.newPage();
    await pagina.goto("/");
    await expect(pagina.locator("html")).not.toHaveClass(/lenis/);
    await contexto.close();
  });
});
