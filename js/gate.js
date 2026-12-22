import { state, track } from './store.js';
import { esc, icon, P, toast } from './ui.js';
import { questions, verdicts, caseNumber } from './cases.js';
import { reportCard } from './report.js';

const officer = '<img class="officer" src="assets/chief.webp" alt="출국 심사관 김냥철">';
const landing = () => state.issuedAt ? '#/home' : '#/welcome';
const strip = '<div class="caution"></div>';
const back = '<button class="gate-back" data-act="gate-back" aria-label="이전으로">'+icon(P.back,21)+'</button>';
const plane = '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M14 4Q16-2 18 4L19 11L30 18V21L19 18L18 25L22 28V30L16 29L10 30V28L14 25L13 18L2 21V18L13 11Z"/></svg>';
const mast = (prefix='') => `<header class="gate-head">${prefix}<span class="g-logo">${plane} Tailport</span><span class="g-num">GATE <b>01</b></span></header>`;
const primary = (action, title) => `<button class="go-gate" data-act="${action}">${title} <span aria-hidden="true">↗</span></button>`;

export function welcome() {
  return `<div class="gate air-start">
    ${mast()}
    <div class="terminal">
      <div class="clouds"></div>
      <div class="air-copy"><span>반려동물 출국 심사소</span>
      <h1>우리 애가 공항에서<br><em>딱 걸린</em> 이유</h1></div>
      <button class="agent" data-act="gate-quip" aria-label="김냥철 심사관에게 말 걸기">
        <svg class="flight-path" viewBox="0 0 200 85" fill="none" aria-hidden="true">
          <path d="M-10 80 Q55 -10 92 33 C118 68 62 70 90 37 Q109 13 158 15" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>
          <path transform="translate(177 16) rotate(95) translate(-16 -16)" fill="currentColor" d="M14 4Q16-2 18 4L19 11L30 18V21L19 18L18 25L22 28V30L16 29L10 30V28L14 25L13 18L2 21V18L13 11Z"/>
        </svg>
        ${officer}<span>잠깐만요.<br>가방 열어 봐요.</span>
      </button>
    </div>
    <div class="counter">${strip}<div class="desk-tag">출국 심사관 &nbsp; <b>김냥철</b></div></div>
    <div class="checkin">
      ${primary('gate-start','우리 애 심사받기')}
      <p>질문 3개로 알아보는 우리 애의 적발 사유</p>
      <a class="skip-gate" href="#/pet"><i class="mini-book" aria-hidden="true">${icon(P.stamp,16)}</i> 반려동물 여권 바로 만들기 ${icon(P.chev,16)}</a>
      ${caseNumber(state.inspection) !== null ? '<a class="gate-out" href="#/gate">지난 심사표 보기</a>' : ''}
      ${state.pendingCode ? '<p>초대 코드는 여권을 발급할 때 확인해요.</p>' : ''}
    </div>
  </div>`;
}

let answers = [];
let mode = 'feed';
let exportFile;
let showing = false;

export function gateBanner() {
  const done = caseNumber(state.inspection);
  return `<a class="gate-banner" href="#/gate">${officer}<span><small>김냥철의 출국 심사소</small>
    <b>${done === null ? '우리 애가 공항에서 딱 걸린 이유' : verdicts[done][0]+' · 결과 보기'}</b></span>${icon(P.chev,20)}</a>`;
}

export function gatePage(photoJob) {
  const number = caseNumber(state.inspection);
  if (showing && number !== null) {
    return `<div class="gate gate-result">
      ${mast(back)}
      <h1 class="sr">적발 사유 · ${verdicts[number][0]}</h1>
      <div class="g-switch">${[['feed','피드'],['story','스토리']].map(([id,text])=>`<button data-act="gate-size" data-v="${id}" aria-pressed="${mode === id}">${text}</button>`).join('')}</div>
      <div class="report-wrap"><canvas class="case-card ${mode}" width="1080" height="${mode==='feed'?1350:1920}" role="img" aria-label="${verdicts[number].slice(0,4).join(' ')}"></canvas></div>
      <div class="g-ops"><button data-act="gate-save" disabled>${icon(P.download,19)} 저장</button><button data-act="gate-share" disabled>${icon(P.share,18)} 결과 공유</button></div>
      <a class="go-gate" href="${state.issuedAt?'#/home':'#/pet'}">${state.issuedAt ? '내 여권 보러 가기' : '이제 우리 애 여권 만들기'} <span>↗</span></a>
      <div class="gate-etc"><button data-act="gate-link">친구에게 심사 링크 보내기</button><button data-act="gate-start">다시 하기</button></div>
    </div>`;
  }
  const i=answers.length, q=questions[i];
  const prompt=q?q[1]:'사진과 이름을 대조하겠습니다.';
  const body=q ? `<div class="quiz-slip">
    <div class="q-index"><span>QUESTION 0${i+1} / 03</span><i style="--progress:${(i+1)*100/3}%"></i></div>
    <h1>${q[0]}</h1>
    ${q.slice(2).map((a,j)=>`<button class="q-option" data-act="gate-pick" data-v="${j}"><i>${j?'B':'A'}</i>${a}</button>`).join('')}
  </div>` : `<div class="quiz-slip applicant">
    <div class="q-index">FINAL CHECK &nbsp; / &nbsp; 본인 확인</div>
    <h1>누가 걸렸나요?</h1>
    <div class="id-row">
      <input class="sr" type="file" data-photo id="airphoto" accept="image/*,image/heic,image/heif,.heic,.heif" ${photoJob.status?'disabled':''}>
      <label for="airphoto">${state.photo?`<img src="${state.photo}" alt="선택한 사진">`:icon(P.camera,26)}<span>${state.photo?'사진 변경':'사진 추가'}</span></label>
      <label>반려동물 이름<input class="input" data-bind="pet.name" value="${esc(state.pet.name)}" maxlength="10" placeholder="예) 보리"><small>여권에도 그대로 쓸 수 있어요.</small></label>
    </div>
    <p role="status">${photoJob.status||photoJob.error||(state.photo?'사진과 이름은 이 기기에 저장돼요.':'사진을 건너뛰면 발바닥으로 표시해요.')}</p>
    ${photoJob.status?'':primary('gate-reveal','적발 사유 확인하기')}
  </div>`;
  return `<div class="gate quiz">
    ${mast(back)}<div class="question-desk"><div class="interview">${officer}<p>${prompt}</p></div>${strip}</div>
    ${body}
    <a class="gate-out" href="${landing()}">심사 그만두기</a>
  </div>`;
}

export function enterGate(freshStart) {
  mode='feed';
  showing = !freshStart && caseNumber(state.inspection) !== null;
  answers = [];
}

export async function paintReport(root) {
  const c=root.querySelector('.case-card');
  exportFile = null;
  if (!c) return;
  try {
    await reportCard(c,caseNumber(state.inspection),state.pet.name.trim(),state.photo);
    const blob=await new Promise(res=>c.toBlob(res,'image/png'));
    if (!c.isConnected) return;
    if (!blob) throw Error('PNG');
    exportFile=new File([blob], 'tailport-check-'+mode+'.png',{type:'image/png'});
    root.querySelectorAll('.g-ops button').forEach(b=>b.disabled=false);
  } catch {
    if (c.isConnected) { toast('심사표를 만들지 못했어요. 다시 시도해 주세요'); }
  }
}

export function gateActions(refresh,download) {
  function reveal() {
    state.inspection=[...answers];showing=true;mode='feed';
    history.replaceState(null,'','#/gate');
    track('gate_done',{number:caseNumber(answers)});refresh();
  }
  function start() { answers=[];showing=false;mode='feed';refresh(); }
  const send = () => {
    if (!exportFile) return;
    download(exportFile,exportFile.name);track('gate_download');
  };
  return {
    'gate-quip':el=>{
      const lines=['간식으로 매수 금지입니다.', '무슨 맛인데요?', '참치라면 얘기가 다르죠.', '다음 승객 들어오세요.'];
      const i=Number(el.dataset.line || 0);
      el.querySelector('span').textContent=lines[i];
      el.dataset.line=(i+1)%lines.length;
    },
    'gate-start':()=>{
      if (location.hash.startsWith('#/gate')) start();
      else location.hash='/gate?new=1';
    },
    'gate-back':()=>{
      if (showing || !answers.length) {location.hash=landing();return;}
      answers.pop();refresh();
    },
    'gate-pick':el=>{
      if (answers.length>=3) return;
      answers.push(+el.dataset.v);
      if (answers.length===3 && state.issuedAt) reveal(); else refresh();
    },
    'gate-reveal':reveal,
    'gate-size':el=>{mode=el.dataset.v;refresh();},
    'gate-save':send,
    'gate-share':async()=>{
      if (!exportFile) return;
      const files=[exportFile];
      if (navigator.canShare?.({files})) {
        try {await navigator.share({files});track('gate_share');return;}
        catch(e) { if (e.name==='AbortError') return; }
      }
      send();toast('저장한 심사표를 스토리에 올려 보세요.');
    },
    'gate-link':async()=>{
      const url=location.origin+location.pathname+'#/gate?new=1';
      try {
        if (navigator.share) await navigator.share({title:'우리 애가 공항에서 딱 걸린 이유',url});
        else {await navigator.clipboard.writeText(url);toast('친구용 심사 링크를 복사했어요');}
      } catch(e) {if(e.name!=='AbortError') window.prompt('심사 링크를 복사해 주세요',url);}
    },
  };
}
