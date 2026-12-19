import { decodeLetter, questionBank, dateLabel } from "./engine";
import { mountBook } from "./book";
import paperCSS from "./postoffice.css?raw";
import pageCSS from "./book.css?raw";
import { pictures } from "./gallery";
export function download(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function offline(token: string) {
  if (!/^v[12]\.[\w-]+$/.test(token)) throw Error("无效卡片");
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none';base-uri 'none'">
 <meta name="viewport" content="width=device-width, initial-scale=1"><title>致十年后的我 · 私密拆信</title>
 <style>${pageCSS} ${paperCSS}</style>
 <body class="portable33"><main>
 <div id="sea" class="harbour33"><div class="night33"><div class="skyTitle33">A LETTER TO MY FUTURE SELF</div>
 <h1>致十年后的我</h1><p>有些话，想等十年再说给你听。</p>
 <div class="envelope33" aria-hidden="true"><i></i><b>印</b></div>
 <form autocomplete="off" class="coverAction33"><label><span class="visually33">封存口令</span><input type="password" required maxlength="128" placeholder="输入你的封存口令" autocomplete="off"></label><p role="alert"></p><button>拆信</button><small>仅凭口令拆信 · 离开窗口后自动锁定</small></form>
 </div><small class="ill33">AI 生成 · 插画</small></div>
 <div id="opened" class="openLetter33" hidden>
 <div class="keepsake33"><div class="postal33">给未来的你</div><img alt="信件插画" hidden><div id="pages"></div></div>
 <div class="stationery33"><article hidden><small class="sent33"></small><h1>致十年后的我</h1><p></p><div class="signed33">十年前的你 <b>印</b></div><div class="finish33"><button>重新锁定</button></div></article></div></div></main>
 <script>
 const pictures=${JSON.stringify(pictures)}, sea=document.getElementById("sea"), shelf=document.getElementById("opened"), only=document.querySelector(".keepsake33>img");
 sea.style.setProperty("--sea","url("+pictures[6].src+")");
 const form=document.querySelector('form'), article=document.querySelector('article'), input=form.querySelector('input');
 let book=null;let epoch=0;const lock=()=>{epoch++;book?.destroy();book=null;article.hidden=true;article.querySelector('p').textContent='';article.querySelector('small').textContent='';only.removeAttribute('src');shelf.hidden=true;sea.hidden=false;input.value=''};
 article.querySelector('button').onclick=lock;
 window.addEventListener("pagehide",lock);window.addEventListener("blur",lock);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)lock()});
 form.onsubmit=async e=>{e.preventDefault();const attempt=++epoch; const msg=form.querySelector('p');msg.textContent='';try{
 const [date,mode,text,cards,mark]=await (${decodeLetter.toString()})("${token}",input.value,${JSON.stringify(questionBank)});
 if(document.hidden || epoch!==attempt)return;
 const pic=pictures[mode], label=(${dateLabel.toString()});
 sea.hidden=true;shelf.hidden=false;only.hidden=!!cards;
 if(cards){article.hidden=false;
    book?.destroy();
    book=(${mountBook.toString()})(document.getElementById('pages'),pictures,cards,[label(date),label(date,10)],{download:true,autoPlay:true,mark});
 }else{
    only.src=pic.src;only.alt=pic.alt;
 }
 article.querySelector('p').textContent=text;article.querySelector('small').textContent='写于 '+label(date)+'　→　寄往 '+label(date,10);article.hidden=false;
 }catch{lock();msg.textContent="无法打开，请核对口令和文件。"}finally{input.value=""}};
 </script></html>`;
}
