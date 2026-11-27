import {verifiedWechatLink} from './core.mjs'
const $=s=>document.querySelector(s),deck=$('.card-deck'),dialog=$('#wechat-dialog'),status=$('#action-status')
let face='front',card,loadFailed=false
function showFace(next){face=next;deck.dataset.face=face;deck.setAttribute('aria-label',`当前${face==='front'?'正面':'背面'}，点击查看${face==='front'?'背面':'正面'}`);$('.card-front').setAttribute('aria-hidden',String(face!=='front'));$('.card-back').setAttribute('aria-hidden',String(face!=='back'));document.querySelectorAll('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.show===face)));deck.classList.remove('switching');void deck.offsetWidth;deck.classList.add('switching')}
deck.addEventListener('click',()=>showFace(face==='front'?'back':'front'))
deck.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showFace(face==='front'?'back':'front')}})
document.querySelectorAll('[data-show]').forEach(b=>b.addEventListener('click',()=>showFace(b.dataset.show)))
function measure(){const content=$('.back-content'),css=getComputedStyle(content);const required=$('.back-top').offsetHeight+$('.back-bottom').offsetHeight+parseFloat(css.paddingTop)+parseFloat(css.paddingBottom)+parseFloat(css.gap);const height=Math.ceil(Math.max(deck.clientWidth/1.828,required));if(Math.abs(deck.clientHeight-height)>1)deck.style.setProperty('--card-height',height+'px')}
new ResizeObserver(measure).observe(deck);document.fonts.ready.then(measure);measure()
$('.watermark').textContent=$('.back-top h2').textContent.slice(-1)
function notify(text){status.textContent=text}
$('#wechat-open').addEventListener('click',()=>{dialog.showModal();if(!card&&!loadFailed)notify('正在读取二维码…')})
$('.close').addEventListener('click',()=>dialog.close())
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}})
$('#copy-wechat').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#wechat-value').textContent);notify('微信号已复制。请在微信「添加朋友」中粘贴。')}catch{const range=document.createRange();range.selectNodeContents($('#wechat-value'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);notify('未能自动复制，请长按或选中上方微信号复制。')}})
$('#wechat-qr').addEventListener('error',()=>{$('#wechat-qr').hidden=true;$('#qr-error').hidden=false;$('#recognize-qr').hidden=true})
try{const response=await fetch('card.json',{cache:'no-store'});if(!response.ok)throw Error('load');card=await response.json();const assetBase=new URL('.',import.meta.url),qr=new URL(card.wechatQr,assetBase);if(qr.origin!==location.origin||!/^assets\/qr\/[\w-]+\.(png|jpg|jpeg|webp)$/.test(card.wechatQr))throw Error('qr');$('#wechat-qr').src=qr.href;if(!/MicroMessenger/i.test(navigator.userAgent))$('#recognize-qr').href=qr.href;const link=verifiedWechatLink(card);if(link){$('#wechat-direct').href=link;$('#wechat-direct').hidden=false}notify('')}catch{loadFailed=true;$('#wechat-qr').hidden=true;$('#recognize-qr').hidden=true;notify('二维码暂时无法加载，仍可复制上方微信号。刷新页面可重试。')}
