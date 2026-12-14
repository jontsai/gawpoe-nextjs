import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load} from 'cheerio';
const stories=[['eb5-investors-v-cmb-export-oral-argument','h-C8dr0hdrg','2026-12-10'],['us-wholesale-v-innovation-ventures-oral-argument','Bekd17JEh0w','2026-10-27'],['doe-v-fenix-international-oral-argument','V3P2ZxZwI9E','2026-06-09']];
test('Appeals replaces only the oldest Randolph Gaw example and preserves the other arguments',()=>{
 const $=load(readFileSync('out/appeals/index.html'));
 assert.deepEqual($('iframe').map((_,e)=>new URL($(e).attr('src')).pathname.split('/').pop()).get(),['h-C8dr0hdrg','AFDqn7k1te4','Amqm_wMLQEI','LgXXICLXuVQ','P2hw03AQ-wA','_nh2KU2lWGQ']);
});
test('three oral arguments have distinct articles, supplied dates, official embeds, and chronological press links',()=>{
 const press=load(readFileSync('out/press/index.html'));
 const dates=press('.wp-block-latest-posts__list > li time').map((_,e)=>press(e).attr('datetime').slice(0,10)).get();
 assert.deepEqual(dates,[...dates].sort().reverse());
 for(const [slug,video,date] of stories){
  const $=load(readFileSync(`out/${slug}/index.html`));
  assert.equal($('.wp-block-post-content iframe').attr('src'),`https://www.youtube.com/embed/${video}`);
  assert.equal($('.wp-block-post-content time').attr('datetime'),date);
  assert.equal(press(`.wp-block-latest-posts__post-title[href="/${slug}/"]`).length,1);
  assert.ok(readFileSync('public/wp-sitemap-posts-post-1.xml','utf8').includes(`/${slug}/`));
 }
});
test('new stories use distinct subject images consistently, not attorney portraits',()=>{
 const images=['/wp-content/uploads/2025/03/Lady-Justice.jpeg','/wp-content/uploads/2024/10/5hourenergy.jpeg','/wp-content/uploads/2024/10/Onlyfans-logo-e1727922599973.jpg'];
 const press=load(readFileSync('out/press/index.html'));
 for(const [i,[slug]] of stories.entries()){
  const $=load(readFileSync(`out/${slug}/index.html`));
  assert.equal($('.wp-site-blocks > .wp-block-post-featured-image img').attr('src'),images[i]);
  const thumb=press(`.wp-block-latest-posts__list > li`).filter((_,el)=>press(el).find(`a[href="/${slug}/"]`).length).find('img').attr('src');
  assert.ok(thumb && !thumb.includes('Randy'));
 }
});
