import {test,expect} from '@playwright/test';
const cases=[['la-international-corp-v-prestige-brands-holdings','Eye-drop'],['galic-v-goodenbour','Basketball-1'],['small-businesses-claim-unfair-snack-pricing-by-frito-lay','Chips']];
for(const width of [1440,390])test(`legacy case images ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 for(const [slug,image] of cases){
  await page.goto('/'+slug+'/');
  const feature=page.locator('.wp-site-blocks > .wp-block-post-featured-image img');
  await expect(feature).toHaveAttribute('src',new RegExp(image));
  await expect.poll(()=>feature.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  const box=await feature.boundingBox();expect(box!.height).toBeLessThanOrEqual(360);expect(box!.y).toBeGreaterThanOrEqual(69);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`artifacts/legacy-${slug}-${width}.png`,fullPage:true});
 }
 await page.goto('/press/');
 for(const [slug,image] of cases)await expect(page.locator(`a[href="/${slug}/"] img`).first()).toHaveAttribute('src',new RegExp(image));
});
