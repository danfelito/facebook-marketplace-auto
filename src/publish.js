const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const datosPath = path.join(__dirname, '../data/publicaciones.json');
  
  if (!fs.existsSync(datosPath)) {
    console.error('Error: Crea data/publicaciones.json con el formato de ejemplo');
    process.exit(1);
  }
  
  const { publicaciones } = JSON.parse(fs.readFileSync(datosPath, 'utf8'));
  
  if (!publicaciones || publicaciones.length === 0) {
    console.error('Error: No hay publicaciones en data/publicaciones.json');
    process.exit(1);
  }
  
  const publicacion = publicaciones[0]; // Primera publicación pendiente
  
  const sessionPath = path.join(__dirname, '../data/session.json');
  let context;
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled']
  });
  
  // Cargar sesión guardada si existe
  if (fs.existsSync(sessionPath)) {
    context = await browser.newContext({
      storageState: sessionPath,
      viewport: { width: 1280, height: 800 }
    });
  } else {
    console.log('No hay sesión guardada. Ejecuta primero: npm run login');
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 }
    });
  }
  
  const page = await context.newPage();
  
  // Ir a crear publicación
  await page.goto('https://www.facebook.com/marketplace/create/item/');
  
  // Esperar formulario
  await page.waitForSelector('[aria-label="Título"], [aria-label*="título"]', { timeout: 15000 });
  
  // Llenar campos
  console.log(`Creando publicación: ${publicacion.titulo}`);
  
  // Título
  const tituloField = await page.$('[aria-label="Título"], [aria-label*="título"]');
  if (tituloField) {
    await tituloField.fill(publicacion.titulo);
  }
  
  // Precio
  const precioField = await page.$('[aria-label="Precio"]');
  if (precioField) {
    await precioField.fill(publicacion.precio.toString());
  }
  
  // Categoría (seleccionar)
  if (publicacion.categoria) {
    const categoriaSelector = await page.$('text=Categoría');
    if (categoriaSelector) {
      await categoriaSelector.click();
      await page.click(`text=${publicacion.categoria}`);
    }
  }
  
  // Descripción (contenteditable)
  const descField = await page.$('[aria-label*="descripción"], [aria-label*="Descripción"]');
  if (descField) {
    await descField.fill(publicacion.descripcion);
  }
  
  // Ubicación
  if (publicacion.ubicacion) {
    const ubicacionField = await page.$('[aria-label*="Ubicación"]');
    if (ubicacionField) {
      await ubicacionField.fill(publicacion.ubicacion);
      await page.waitForTimeout(1000);
      await page.keyboard.press('Enter');
    }
  }
  
  // Imágenes
  if (publicacion.imagenes && publicacion.imagenes.length > 0) {
    const fileInput = await page.$('input[type="file"]');
    if (fileInput) {
      await fileInput.setInputFiles(publicacion.imagenes);
    }
  }
  
  console.log('\n✓ Campos completados. Revisa la publicación y presiona "Publicar" manualmente.');
  console.log('Navegador abierto para que publiques cuando estés listo.');
  
})();