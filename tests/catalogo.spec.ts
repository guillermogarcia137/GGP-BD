import {test,expect} from '@playwright/test'
for(const width of [390,1280])test('Explorar y localizar un set a '+width+' px',async({page})=>{
 await page.setViewportSize({width,height:850});await page.goto('./')
 await expect(page.getByRole('heading',{name:'Inicio',exact:true})).toBeVisible()
 await page.getByRole('searchbox').fill('21309')
 await page.getByRole('button',{name:/NASA Apolo Saturno V/}).click()
 await expect(page.getByRole('dialog')).toContainText('Set 21309')
 await page.getByRole('button',{name:'Acceder para guardar'}).click()
 await expect(page.getByLabel('Correo electrónico')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
