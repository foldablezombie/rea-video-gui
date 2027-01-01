'use strict';
const isMac=/Mac|iPhone|iPad/.test(navigator.platform);
function tr(text){
 if(!text||typeof text!=='string')return text;
 let value=text.replace(text.trim(),()=>MESSAGES[text.trim()]??text.trim());
 return isMac?value:value.replaceAll('⌘','Ctrl+').replaceAll('⇧','Shift+').replaceAll('⌥','Alt')
}
function drawingHint(layer){
 return layer.meaning==='pointer'?tr('대상 가리키기'):layer.meaning==='shape'?tr('새 모양 참고'):''
}
document.documentElement.lang=LANGUAGE==='zh'?'zh-Hans':LANGUAGE;
const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
for(let node=nodes.nextNode();node;node=nodes.nextNode()){
 if(node.parentElement.tagName!=='SCRIPT')node.nodeValue=tr(node.nodeValue)
}
for(const el of document.querySelectorAll('[alt],[placeholder],[title],[aria-label]')){
 for(const attr of ['alt','placeholder','title','aria-label']){
  if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)))
 }
}
function languageURL(url,choice){
 const target=new URL(url,location.href);
 if(choice==='auto')target.searchParams.delete('lang');
 else target.searchParams.set('lang',choice);
 return target.href
}
for(const picker of document.querySelectorAll('[data-language]')){
 for(const [k,name] of Object.entries(LANGUAGE_NAMES))picker.add(new Option(name,k));
 picker.value=LANGUAGE_CHOICE;
 picker.title=LANGUAGE_NAMES[LANGUAGE_CHOICE];
 picker.setAttribute('aria-label',tr('표시 언어'));
 picker.onchange=async()=>{
  if(dirty||Sketch.active()){
   picker.value=LANGUAGE_CHOICE;
   const msg=tr('언어를 바꾸기 전에 저장하세요.');
   if(document.getElementById('folders').open)folderMessage(msg);else notify(msg);
   return
  }
  try{
   await api('preferences',{language:picker.value});
   await Prefs.session();location.replace(languageURL(location.href,picker.value))
  }catch(e){picker.value=LANGUAGE_CHOICE;error(e)}
 }
}
