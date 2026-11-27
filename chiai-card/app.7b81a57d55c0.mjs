import {verifiedWechatLink} from './core.5038fe7caa39.mjs'
const $=s=>document.querySelector(s),deck=$('.card-deck'),dialog=$('#wechat-dialog'),status=$('#action-status')
// Accept the short-lived test markup too, so cached HTML can recover safely.
const qrImage=$('#wechat-qr'),saveQr=$('#save-qr')||$('#recognize-qr')
if(saveQr){if(saveQr.id==='recognize-qr'){saveQr.firstChild.textContent='保存二维码 ';saveQr.querySelector('path')?.setAttribute('d','M12 4v16m-6-6 6 6 6-6')}saveQr.id='save-qr';saveQr.className='save-qr';saveQr.setAttribute('download','微信二维码.jpg');saveQr.href=qrImage.currentSrc||qrImage.src}
$('.sheet-description').textContent='用微信扫一扫，或保存后在微信中识别。'
$('.sheet-hint').textContent='iPhone 如未下载，可长按二维码保存。微信内可长按识别；添加好友仍需对方确认。'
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
qrImage.addEventListener('error',()=>{qrImage.hidden=true;$('#qr-error').hidden=false;if(saveQr)saveQr.hidden=true})
qrImage.addEventListener('load',()=>{qrImage.hidden=false;$('#qr-error').hidden=true;if(saveQr)saveQr.hidden=false})
try{const response=await fetch('card.json',{cache:'no-store'});if(!response.ok)throw Error('load');card=await response.json();const assetBase=new URL('.',import.meta.url),qr=new URL(card.wechatQr,assetBase);if(qr.origin!==location.origin||!/^assets\/qr\/[\w-]+\.(png|jpg|jpeg|webp)$/.test(card.wechatQr))throw Error('qr');qrImage.src=qr.href;qrImage.hidden=false;if(saveQr)saveQr.href=qr.href;const link=verifiedWechatLink(card);if(link){$('#wechat-direct').href=link;$('#wechat-direct').hidden=false}notify('')}catch{loadFailed=true;notify('资料更新失败，仍可使用已显示的二维码，或复制上方微信号。刷新页面可重试。')}
