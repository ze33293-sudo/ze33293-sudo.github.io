export const officialWechatHosts=new Set(['u.wechat.com','weixin.qq.com','open.weixin.qq.com'])
export function verifiedWechatLink(card){
 if(card.wechatLinkVerified!==true)return ''
 try{const u=new URL(card.wechatLink);return u.protocol==='https:'&&officialWechatHosts.has(u.hostname)&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function validateCard(card,{publish=false}={}){
 if(!/^[a-zA-Z0-9_-]{1,32}$/.test(card.id||''))throw new Error('名片编号无效')
 for(const [key,max]of Object.entries({name:40,role:80,company:120,phone:24,wechat:80,city:80,highlights:240}))if(typeof card[key]!=='string'||card[key].length>max)throw new Error('名片字段无效：'+key)
 if(card.wechatAddTarget!==undefined&&(typeof card.wechatAddTarget!=='string'||!/^[-_a-zA-Z0-9+]{1,80}$/.test(card.wechatAddTarget)))throw new Error('微信添加目标格式无效')
 if(!card.name.trim())throw new Error('请填写姓名')
 if(card.phone&&!/^\+?[\d\s()-]{6,24}$/.test(card.phone))throw new Error('手机号格式无效')
 if(!/^assets\/qr\/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(card.wechatQr||''))throw new Error('请提供本地微信二维码图片')
 if(publish&&(card.status!=='ready'||card.isDemo===true))throw new Error('该名片尚未核对，不可发布')
 if(card.wechatLinkVerified&&!verifiedWechatLink(card))throw new Error('已核验的微信链接格式无效')
 return card
}
const escV=value=>String(value||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')
export function vcard(card){
 const lines=['BEGIN:VCARD','VERSION:3.0','N:;'+escV(card.name)+';;;','FN:'+escV(card.name)]
 if(card.company)lines.push('ORG:'+escV(card.company))
 if(card.role)lines.push('TITLE:'+escV(card.role))
 if(card.phone)lines.push('TEL;TYPE=CELL:'+escV(card.phone))
 const notes=[card.wechat&&'微信：'+card.wechat,card.city&&'城市：'+card.city,card.highlights].filter(Boolean).join('\n')
 if(notes)lines.push('NOTE:'+escV(notes))
 lines.push('END:VCARD')
 return lines.join('\r\n')+'\r\n'
}
export const escapeHtml=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function ndefUriBytes(url){
 const u=new URL(url);if(u.protocol!=='https:')throw new Error('写卡网址必须使用HTTPS')
 const size=new TextEncoder().encode(u.href.slice(8)).length+1
 const recordBytes=(size<256?4:7)+size
 return recordBytes+(recordBytes<255?2:4)+1
}
