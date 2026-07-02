const { chromium } = require('playwright');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

(async () => {
  if (!process.env.FACEBOOK_EMAIL || !process.env.FACEBOOK_PASSWORD) {
    console.error('Error: Configura FACEBOOK_EMAIL y FACEBOOK_PASSWORD en .env');
    process.exit(1);
  }

  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled']
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();

  // Login
  await page.goto('https://www.facebook.com/login');
  
  await page.fill('#email', process.env.FACEBOOK_EMAIL);
  await page.fill('#pass', process.env.FACEBOOK_PASSWORD);
  await page.click('button[name="login"]');
  
  // Esperar a estar logueado
  try {
    await page.waitForURL(url => !url.includes('/login'), { timeout: 30000 });
    console.log('Login exitoso');
    
    // Guardar estado de sesión
    await context.storageState({ 
      path: path.join(__dirname, '../data/session.json') 
    });
    console.log('Sesión guardada en data/session.json');
  } catch (e) {
    console.error('Error en login. Verifica credenciales.');
    await browser.close();
    process.exit(1);
  }
  
  await browser.close();
})();