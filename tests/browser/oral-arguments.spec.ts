import {test,expect} from '@playwright/test';
for(const width of [1440,390])test(`oral argument updates ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto('/appeals/');
 await expect(page.locator('iframe').first()).toHaveAttribute('src','https://www.youtube.com/embed/h-C8dr0hdrg');
 await expect(page.locator('iframe')).toHaveCount(6);
 await page.screenshot({path:`artifacts/appeals-${width}.png`,fullPage:true});
 for(const slug of ['eb5-investors-v-cmb-export-oral-argument','us-wholesale-v-innovation-ventures-oral-argument','doe-v-fenix-international-oral-argument']){
  await page.goto('/press/');
  await page.locator(`.wp-block-latest-posts__post-title[href="/${slug}/"]`).click();
  await expect(page.locator('.wp-block-post-content iframe')).toBeVisible();
  await expect(page.getByRole('link',{name:'Watch on YouTube'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`artifacts/${slug}-${width}.png`,fullPage:true});
 }
});
