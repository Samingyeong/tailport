// Tailport PWA: router, screens and actions.
import { CONFIG } from './config.js?v=15';
import {
  state, save, reset, track, stamp, COATS, JOBS, SKILLS, ALLERGIES, coatList, coatName,
  isTester, checkCode, beforeDeadline, fmtDate, fmtBirth, age, petName, petWord, josa, ensurePassportNo,
} from './store.js?v=15';
import { ITEMS, SEASON, isOn, wearsFace } from './items.js';
import { esc, icon, P, PAW, SPARK_FILL, topbar, progress, stepLabel, toast, openSheet, closeSheet } from './ui.js?v=15';
import { openingStage, fitStages, replay, photoSrc, decoratedScene, coverBox, mrz, stickerSrc, itemThumb, itemName, itemShort } from './passport.js?v=15';
import { questions, answerLines, SURVEY_VERSION } from './survey.js';
import { birthFromParts, birthOptions } from './birth.js?v=15';
import { readPhoto } from './photo.js';
import { headOf, makeSticker, warmUp } from './cutout.js';
import { makeStoryVideo } from './video.js?v=15';

const app = document.getElementById('app');
const won = (n) => `${n.toLocaleString('ko-KR')}원`;
const issued = () => !!state.issuedAt;
const go = (hash) => { location.hash = hash; };
const SUN = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#F2A03D"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#F2A03D" stroke-width="2" stroke-linecap="round"/></svg>';

// ---------- item rules ----------
const PREMIUM = ITEMS.filter((x) => x.price && !x.season);
const HIDDEN = ITEMS.filter((x) => x.season);
const isFree = (it) => it.owned || !it.price || (it.season && isTester()) || (isTester() && it.price) || state.deco.bought[it.id];
const priceOf = (it) => (isFree(it) ? 0 : it.price);

// ---------- local UI state per screen ----------
const ui = { decoTab: 'c', draft: null, codeInput: '', codeErr: '', codeOk: false, surveyStep: 1, answers: {}, story: null, storyKey: '', storyProgress: 0 };

// ---------- screens ----------
const S = {};

S.welcome = () => {
  const code = state.pendingCode;
  return `<div class="scr white">
  <header class="topbar"><span class="jua" style="font-size:22px;color:var(--green)">Tailport</span><span></span></header>
  <div class="flatlay" aria-hidden="true">
    <div style="position:absolute;left:50%;top:44px;margin-left:-10px;transform:rotate(8deg)">${coverBox(150, 219, 'box-shadow:0 2px 4px rgba(0,0,0,.1),0 18px 36px rgba(0,0,0,.2)')}</div>
    <div class="obj" style="position:absolute;left:50%;top:176px;margin-left:-168px;width:196px;border-radius:14px;background:#FFFFFF;padding:10px 12px;transform:rotate(-7deg)">
      <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:700;letter-spacing:.14em;color:var(--navy)"><span>PET ID CARD</span><span style="color:var(--green)">TAILPORT</span></div>
      <div style="display:flex;gap:10px;margin-top:8px;align-items:center">
        <img src="sample-pet.jpg" alt="" style="width:52px;height:64px;border-radius:6px;object-fit:cover">
        <div><div class="jua" style="font-size:22px;color:var(--navy)">보리</div><div style="font-size:11px;font-weight:600;color:var(--ink3);letter-spacing:.06em">BORI · 220412</div></div>
      </div>
    </div>
    <div style="position:absolute;left:50%;top:40px;margin-left:-160px;width:92px;height:92px;border-radius:50%;box-shadow:inset 0 0 0 3px #B42318,inset 0 0 0 7px #E3F1E9,inset 0 0 0 9px #B42318;color:#B42318;display:grid;place-items:center;text-align:center;transform:rotate(-14deg)"><span><span style="display:block;font-size:10px;font-weight:700;letter-spacing:.14em">WOOF AIR</span><span class="jua" style="display:block;font-size:17px;line-height:22px">첫 여권</span><span style="display:block;font-size:10px;font-weight:700">TAILPORT</span></span></div>
    <div style="position:absolute;right:22px;bottom:26px;width:54px;height:54px;border-radius:50%;box-shadow:inset 0 0 0 2.5px #2C5A8A,inset 0 0 0 5px #E3F1E9,inset 0 0 0 6.5px #2C5A8A;display:grid;place-items:center;transform:rotate(12deg)"><svg width="22" height="22" viewBox="0 0 24 24" fill="#2C5A8A">${PAW}</svg></div>
  </div>
  <div style="display:grid;gap:10px;padding-top:6px">
    <h1>우리 아이 첫 여권,<br>같이 만들어요</h1>
    <p class="sub">사진 한 장과 몇 가지 소개면 3분 안에 여권이 나와요. 예쁘게 꾸며서 인스타에 자랑해 보세요.</p>
  </div>
  ${code ? `<div class="banner"><span class="b-ic">${SPARK_FILL}</span><div style="flex:1;min-width:0"><div class="b-t">테스터 초대 코드가 있어요</div><div class="b-s">${esc(code)} · 여권을 만들면 프리미엄 꾸미기가 열려요</div></div></div>` : ''}
  <div class="bottom">
    <a class="btn primary" href="#/pet">여권 만들기 시작</a>
    <p class="hint" style="text-align:center;margin:6px 0 0">가입 없이 시작해요. 정보는 이 휴대폰에만 저장돼요.</p>
  </div>
</div>`;
};

// Store the precision the guardian chose: YYYY, YYYY-MM, YYYY-MM-DD or empty.
function birthFields(value) {
  const [year, month, day] = value.split('-').map(Number);
  const part = (key, title, current, enabled) => {
    const label = key === 'year' ? '연도' : title;
    return `<button type="button" class="input pick-field${current ? '' : ' empty'}" data-act="birth-open" data-v="${key}" aria-haspopup="dialog" aria-label="태어난 ${label}, ${current ? current + title : '선택 안 함'}" ${enabled ? '' : 'disabled'}><span>${current ? current + title : label}</span>${icon(P.down, 16, '#8B95A1', '2.2')}</button>`;
  };
  return `<div class="field" role="group" aria-label="생년월일">
    <span class="label">생년월일 <span class="muted">· 선택</span></span>
    <div class="birth-fields">
      ${part('year', '년', year, true)}
      ${part('month', '월', month, year)}
      ${part('day', '일', day, month)}
    </div>
    <span class="hint">정확한 생일을 모르면 연도나 연월까지만 골라도 돼요.</span>
  </div>`;
}

// One sheet for the three parts: choosing a year moves on to the month, then the day.
let birthStep = 'year';
function birthSheetBody() {
  const [year, month, day] = state.pet.birth.split('-').map(Number), now = new Date();
  const steps = [['year', '년', '연도', year, true], ['month', '월', '월', month, year], ['day', '일', '일', day, month]];
  const current = { year, month, day }[birthStep];
  const choices = birthOptions(birthStep, year, month, now);
  const unit = birthStep === 'year' ? '' : birthStep === 'month' ? '월' : '';
  return `<h2>${{ year: '몇 년에 태어났나요?', month: '몇 월에 태어났나요?', day: '며칠에 태어났나요?' }[birthStep]}</h2>
    <div class="seg birth-steps">${steps.map(([k, t, label, v, on]) => `<button data-act="birth-step" data-v="${k}" aria-pressed="${k === birthStep}" ${on ? '' : 'disabled'}>${v ? v + t : label}</button>`).join('')}</div>
    <div class="birth-grid ${birthStep}">${choices.map((n) => `<button data-act="birth-pick" data-v="${n}" aria-pressed="${n === current}">${n}${unit}</button>`).join('')}</div>
    <div class="btns">${year ? `<button class="btn primary" data-act="birth-done">${day ? '완료' : month ? '월까지만 알아요' : '연도까지만 알아요'}</button><button class="btn text" data-act="birth-clear">생일 지우기</button>` : '<button class="btn text" data-act="sheet-close">잘 모르겠어요</button>'}</div>`;
}
function drawBirthSheet(focus) {
  const box = document.querySelector('#sheet-root [data-birth-sheet]');
  if (!box) return;
  box.innerHTML = birthSheetBody();
  const grid = box.querySelector('.birth-grid'), on = grid.querySelector('[aria-pressed="true"]');
  if (on) grid.scrollTop = on.offsetTop - grid.offsetTop - grid.clientHeight / 2 + on.offsetHeight / 2;
  if (focus) (on || grid.firstElementChild)?.focus({ preventScroll: true });
}
function closeBirthSheet() {
  closeSheet();
  app.querySelector(`[data-act="birth-open"][data-v="${birthStep}"]`)?.focus({ preventScroll: true });
}

S.pet = (q) => {
  const p = state.pet, edit = q.edit;
  return `<div class="scr">
  ${edit ? topbar({ back: '#/data', title: '기본 정보 고치기' }) : `<header class="topbar"><a class="icon-btn" href="#/welcome" aria-label="뒤로">${icon(P.back)}</a>${progress(1)}${stepLabel(1)}</header>`}
  ${edit ? '' : '<h1>어떤 친구의 여권을<br>만들까요?</h1>'}
  <div style="display:flex;gap:10px">
    <button class="choice" data-act="species" data-v="dog" aria-pressed="${p.species === 'dog'}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PAW}</svg>강아지</button>
    <button class="choice" data-act="species" data-v="cat" aria-pressed="${p.species === 'cat'}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PAW}</svg>고양이</button>
  </div>
  <label class="field"><span class="label">이름</span><input class="input" data-bind="pet.name" value="${esc(p.name)}" placeholder="예: 보리" maxlength="10" autocomplete="off" enterkeyhint="next"></label>
  <label class="field"><span class="label">품종</span><input class="input" data-bind="pet.breed" value="${esc(p.breed)}" placeholder="${p.species === 'cat' ? '예: 코리안 숏헤어' : '예: 웰시코기'}" maxlength="16" list="breeds" autocomplete="off"></label>
  <datalist id="breeds">${(p.species === 'cat' ? ['코리안 숏헤어', '러시안 블루', '브리티시 숏헤어', '스코티시 폴드', '먼치킨', '페르시안', '랙돌', '믹스'] : ['말티즈', '푸들', '포메라니안', '비숑 프리제', '시츄', '웰시코기', '진돗개', '골든 리트리버', '치와와', '믹스']).map((b) => `<option value="${b}">`).join('')}</datalist>
  ${birthFields(p.birth)}
  <div class="field"><span class="label">성별</span>
    <div class="seg"><button data-act="sex" data-v="m" aria-pressed="${p.sex === 'm'}">남아</button><button data-act="sex" data-v="f" aria-pressed="${p.sex === 'f'}">여아</button></div>
    <button class="check-row" data-act="neut" role="checkbox" aria-checked="${p.neut}"><span class="box">${icon(P.check, 16, '#fff', '2.4')}</span>중성화했어요</button>
  </div>
  <label class="field"><span class="label">보호자 이름 <span class="muted" style="font-weight:500">· 선택</span></span><input class="input" data-bind="guardian" value="${esc(state.guardian)}" placeholder="내 여권 정보면에서만 보여요" maxlength="10" autocomplete="off"></label>
  <div class="sticky-bottom">
    <button class="btn primary" data-act="${edit ? 'edit-done' : 'next'}" data-to="#/photo" data-need="pet.name" ${p.name.trim() ? '' : 'aria-disabled="true"'}>${edit ? '저장하기' : '다음: 여권 사진 넣기'}</button>
  </div>
</div>`;
};

const photoJob = { status: '', error: '' };
S.photo = (q) => {
  const has = !!state.photo, edit = q.edit, name = esc(petName());
  return `<div class="scr">
  ${edit ? topbar({ back: '#/data', title: '여권 사진 바꾸기' }) : `<header class="topbar"><a class="icon-btn" href="#/pet" aria-label="뒤로">${icon(P.back)}</a>${progress(2)}${stepLabel(2)}</header>`}
  <h1>${name} 얼굴이 잘 보이는<br>사진을 골라 주세요</h1>
  <div class="photo-frame">${has ? `<img src="${state.photo}" alt="${name} 여권 사진">` : `<span class="guide"></span><span style="color:#B0B8C1;display:grid;justify-items:center;gap:6px;font-size:14px;font-weight:600">${icon(P.camera, 36, '#B0B8C1')}사진을 넣어 주세요</span>`}</div>
  <div class="photo-note" role="status">${photoJob.status ? `<span class="spin"></span>${photoJob.status}` : photoJob.error ? `<span class="err">${photoJob.error}</span>` : 'JPG · PNG · HEIC · HEIF 사진을 사용할 수 있어요.'}</div>
  ${has ? stickerRow() : ''}
  <ul style="margin:0;padding:0;list-style:none;display:grid;gap:8px;font-size:14px;color:var(--ink2);font-weight:500">
    <li style="display:flex;gap:8px;align-items:center">${icon(P.check, 18, '#147550', '2.4')}정면에 가까울수록 여권 사진다워요</li>
    <li style="display:flex;gap:8px;align-items:center">${icon(P.check, 18, '#147550', '2.4')}간식을 카메라 위에 들면 렌즈를 봐요</li>
    <li style="display:flex;gap:8px;align-items:center">${icon(P.check, 18, '#147550', '2.4')}밝은 곳에서 찍으면 털 색이 예쁘게 나와요</li>
  </ul>
  <input type="file" ${photoJob.status ? 'disabled' : ''} accept="image/*,image/heic,image/heif,.heic,.heif" capture="environment" id="cam" class="sr" data-photo>
  <input type="file" ${photoJob.status ? 'disabled' : ''} accept="image/*,image/heic,image/heif,.heic,.heif" id="lib" class="sr" data-photo>
  <div class="sticky-bottom">
    ${photoJob.status ? '<button class="btn primary" disabled>사진 처리 중…</button>' : has ? `<button class="btn primary" data-act="${edit ? 'edit-done' : 'next'}" data-to="#/profile">${edit ? '저장하기' : '이 사진으로 할게요'}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label for="cam" class="btn neutral" style="font-size:16px">${icon(P.camera, 20)}다시 찍기</label><label for="lib" class="btn neutral" style="font-size:16px">${icon(P.image, 20)}앨범에서</label></div>`
    : `<label for="cam" class="btn primary">${icon(P.camera, 20)}사진 찍기</label><label for="lib" class="btn neutral">${icon(P.image, 20)}앨범에서 고르기</label>${edit ? '' : '<a class="btn text" href="#/profile">나중에 넣을게요</a>'}`}
  </div>
</div>`;
};

function stickerRow() {
  const busy = stickerJob.busy, st = state.sticker;
  return `<div class="card" style="display:flex;align-items:center;gap:14px;padding:12px 16px" aria-live="polite">
    <span style="width:64px;height:64px;flex:none;display:grid;place-items:center;border-radius:14px;background:var(--green-pane)">${busy || !st ? '<span class="spin" aria-hidden="true"></span>' : `<img src="${st.src}" alt="${esc(petName())} 스티커" style="max-width:58px;max-height:58px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25));transform:rotate(-6deg)">`}</span>
    <span style="flex:1;font-size:14px;line-height:20px;font-weight:600">${busy || !st ? '배경을 지우고 스티커로 만드는 중이에요…' : st.cut ? '배경을 지우고 스티커로 만들었어요' : '동그란 사진 스티커로 만들었어요'}<span class="hint" style="display:block;font-weight:500">${busy || !st ? '사진은 이 휴대폰 안에서만 처리돼요' : '꾸미기 → 스티커에서 붙일 수 있어요'}</span></span>
  </div>`;
}

// Builds the die-cut face sticker from the current photo (once per photo).
const stickerJob = { busy: false };
async function addHead(st) {
  try { st.head = await headOf(st); save(); if (['deco', 'home'].includes(parse().name)) rerender(); } catch (e) { console.warn(e); }
}
async function ensureSticker() {
  if (!state.photo || stickerJob.busy) return;
  if (state.sticker && state.sticker.for === state.photo.length + ':' + state.photo.slice(-32)) {
    if (!state.sticker.head) addHead(state.sticker); // made before hats existed
    return;
  }
  const photo = state.photo, key = photo.length + ':' + photo.slice(-32);
  stickerJob.busy = true;
  if (['photo', 'deco'].includes(parse().name)) rerender();
  try {
    const r = await makeSticker(photo);
    if (photo !== state.photo) return;
    state.sticker = { ...r, for: key, head: await headOf(r) };
    state.deco.hatFit = {}; // a new photo has a new head
    track('sticker', { cut: r.cut });
    save();
  } catch (e) { console.warn(e); }
  finally {
    stickerJob.busy = false;
    if (photo !== state.photo) ensureSticker();
    else if (['photo', 'deco', 'unlock'].includes(parse().name)) rerender();
  }
}

const previewCard = () => {
  const pr = state.profile, c = coatList()[pr.coat] || COATS[0];
  return `<div class="card obj" style="padding:14px;display:flex;gap:12px;align-items:center;background:#E6F1F9;background-image:repeating-radial-gradient(circle at 20% 50%,rgba(47,95,138,.06) 0 1px,transparent 1px 7px)" aria-label="정보면 미리보기">
    <img src="${photoSrc()}" alt="" style="width:64px;height:80px;border-radius:6px;object-fit:cover;flex:none;background:#DCE6EE">
    <div style="flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 10px">
      ${[['별명 NICK', `<span data-pv="nick">${esc(pr.nick) || '-'}</span>`], ['털 색 COAT', `<span style="display:inline-flex;align-items:center;gap:5px"><span style="width:12px;height:12px;border-radius:50%;flex:none;background:linear-gradient(135deg,${c.a} 50%,${c.b} 50%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)"></span>${esc(c.name)}</span>`], ['직업 JOB', `<span data-pv="job">${esc(pr.job) || '-'}</span>`], ['특기 SKILL', `<span data-pv="skill">${esc(pr.skill) || '-'}</span>`]]
        .map(([l, v]) => `<div style="min-width:0"><div class="dp-l">${l}</div><div style="font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${v}</div></div>`).join('')}
    </div></div>`;
};

S.profile = (q) => {
  const pr = state.profile, edit = q.edit, name = petName();
  const chips = (key, list) => list.map((x) => `<button class="chip" data-act="pick" data-key="${key}" data-v="${esc(x)}" aria-pressed="${pr[key] === x}">${esc(x)}</button>`).join('');
  const swatches = coatList().map((c, i) => `<button data-act="coat" data-v="${i}" aria-pressed="${pr.coat === i}" aria-label="${esc(c.name)}" style="border:0;background:none;padding:0;display:grid;justify-items:center;gap:6px;width:56px;flex:none;font-size:12px;font-weight:600;color:${pr.coat === i ? 'var(--green)' : 'var(--ink3)'}"><span style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,${c.a} 50%,${c.b} 50%);box-shadow:${pr.coat === i ? '0 0 0 2px #fff,0 0 0 4px var(--green)' : 'inset 0 0 0 1px rgba(0,0,0,.12)'}"></span><span style="white-space:nowrap">${esc(c.name)}</span></button>`).join('');
  return `<div class="scr">
  ${edit ? topbar({ back: '#/data', title: '소개 고치기' }) : `<header class="topbar"><a class="icon-btn" href="#/photo" aria-label="뒤로">${icon(P.back)}</a>${progress(3)}${stepLabel(3)}</header>`}
  ${edit ? '' : `<h1>${esc(name)}${josa(name, '은', '는')} 어떤 친구인가요?</h1>`}
  ${previewCard()}
  <label class="field"><span class="label">별명</span><input class="input" data-bind="profile.nick" data-pv-key="nick" value="${esc(pr.nick)}" placeholder="예: ${esc(name)}떡, 털뭉치" maxlength="10" autocomplete="off"></label>
  <div class="field"><span class="label">털 색</span>
    <div class="chips scroll" style="gap:6px">${swatches}<button data-act="add-coat" aria-label="색 추가하기" style="border:0;background:none;padding:0;display:grid;justify-items:center;gap:6px;width:56px;flex:none;font-size:12px;font-weight:600;color:var(--ink3)"><span style="width:44px;height:44px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #C5CCD3;display:grid;place-items:center">${icon(P.plus, 20, '#8B95A1')}</span>색 추가</button></div>
  </div>
  <div class="field"><label class="label" for="job">직업</label>
    <input class="input" id="job" data-bind="profile.job" data-pv-key="job" value="${esc(pr.job)}" placeholder="직접 쓰거나 아래에서 골라요" maxlength="12" autocomplete="off">
    <div class="chips scroll">${chips('job', JOBS)}</div></div>
  <div class="field"><label class="label" for="skill">특기</label>
    <input class="input" id="skill" data-bind="profile.skill" data-pv-key="skill" value="${esc(pr.skill)}" placeholder="직접 쓰거나 아래에서 골라요" maxlength="12" autocomplete="off">
    <div class="chips scroll">${chips('skill', SKILLS)}</div></div>
  <div class="sticky-bottom"><button class="btn primary" data-act="${edit ? 'edit-done' : 'next'}" data-to="#/care">${edit ? '저장하기' : '다음: 꼭 알아야 할 돌봄'}</button></div>
</div>`;
};

S.care = (q) => {
  const c = state.care, edit = q.edit;
  const meds = c.meds.map((m, i) => `<div style="display:flex;align-items:center;gap:10px;background:#F9FAFB;border-radius:12px;padding:10px 12px"><span style="flex:1;font-size:15px;font-weight:600">${esc(m.name)}<span class="muted" style="font-weight:500"> · ${esc(m.time)}</span></span><button class="icon-btn" style="margin:-8px" data-act="del-med" data-v="${i}" aria-label="${esc(m.name)} 지우기">${icon(P.close, 18, '#8B95A1')}</button></div>`).join('');
  return `<div class="scr">
  ${edit ? topbar({ back: '#/data', title: '돌봄 정보 고치기' }) : `<header class="topbar"><a class="icon-btn" href="#/profile" aria-label="뒤로">${icon(P.back)}</a>${progress(4)}${stepLabel(4)}</header>`}
  ${edit ? '' : '<div style="display:grid;gap:8px"><h1>꼭 알아야 할 것부터<br>알려 주세요</h1><p class="sub">나머지는 나중에 천천히 채워도 돼요.</p></div>'}
  <section class="card" style="display:grid;gap:12px"><h2 style="font-size:18px">알레르기가 있나요?</h2>
    <div class="chips">${ALLERGIES.map((a) => `<button class="chip" data-act="allergy" data-v="${a}" aria-pressed="${c.allergies.includes(a)}">${a}</button>`).join('')}</div>
    <input class="input" data-bind="care.allergyOther" value="${esc(c.allergyOther)}" placeholder="그 밖에 있다면 적어 주세요" maxlength="30">
  </section>
  <section class="card" style="display:grid;gap:12px"><h2 style="font-size:18px">식사</h2>
    <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:15px;font-weight:600;color:var(--ink2)">하루</span><span class="stepper"><button data-act="step" data-key="meals" data-d="-1" aria-label="한 번 줄이기">−</button><output>${c.meals}번</output><button data-act="step" data-key="meals" data-d="1" aria-label="한 번 늘리기">+</button></span></div>
    <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:15px;font-weight:600;color:var(--ink2)">한 번에</span><span class="stepper"><button data-act="step" data-key="gram" data-d="-10" aria-label="10그램 줄이기">−</button><output>${c.gram}g</output><button data-act="step" data-key="gram" data-d="10" aria-label="10그램 늘리기">+</button></span></div>
  </section>
  <section class="card" style="display:grid;gap:10px"><h2 style="font-size:18px">매일 먹는 약</h2>
    ${meds || '<p class="hint" style="margin:0">없으면 그냥 넘어가도 돼요.</p>'}
    <button class="btn weak" style="height:48px;font-size:16px" data-act="add-med">${icon(P.plus, 18)}약 추가</button>
  </section>
  <label class="field"><span class="label">그 밖에 알아 두면 좋은 것</span><textarea class="input" data-bind="care.note" placeholder="예: 천둥 치면 무서워해요. 산책은 하루 두 번 30분." maxlength="200">${esc(c.note)}</textarea></label>
  <div class="sticky-bottom"><button class="btn primary" data-act="${edit ? 'edit-done' : 'issue'}">${edit ? '저장하기' : '여권 발급하기'}</button></div>
</div>`;
};

S.issued = () => `<div class="scr">
  ${topbar({ back: '#/home', label: '닫기', close: true })}
  <div style="display:grid;gap:6px"><h1>${esc(petName())}의 여권이 나왔어요!</h1><p class="sub">여권 번호 ${esc(state.passportNo)} · 첫 도장을 찍었어요.</p></div>
  ${openingStage()}
  <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:15px;font-weight:600;color:var(--ink2)">${esc(CONFIG.hashtag)}</span>
    <button class="chip" style="height:40px;background:#fff" data-act="replay">${icon(P.replay, 18)}다시 열어 보기</button></div>
  <div class="bottom">
    <a class="btn primary" href="#/share">${icon(P.insta, 20)}인스타 스토리에 자랑하기</a>
    <a class="btn text" href="#/home">여권 보러 갈게요</a>
  </div>
</div>`;

function testerBanner() {
  if (isTester()) {
    return `<a class="banner solid" href="#/deco">${SPARK_FILL}<div style="flex:1;min-width:0"><div class="b-t">시범 테스터 혜택 적용 중 · ${CONFIG.deadlineLabel}까지</div><div class="b-s">프리미엄 ${PREMIUM.length}개 + ${SEASON.name} ${HIDDEN.length}개 무료</div></div>${icon(P.chev, 18, '#fff')}</a>`;
  }
  if (!beforeDeadline()) return '';
  return `<a class="banner" href="#/unlock"><span class="b-ic">${SPARK_FILL}</span><div style="flex:1;min-width:0"><div class="b-t">${state.pendingCode ? '초대 코드가 도착했어요' : 'SNS 테스터 초대를 받으셨나요?'}</div><div class="b-s">프리미엄 ${PREMIUM.length}개 + ${SEASON.name} 무료 · ${CONFIG.deadlineLabel}까지</div></div>${icon(P.chev, 18, '#8B95A1')}</a>`;
}

function installHint() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || state.installHintClosed) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const body = ios
    ? '<b>홈 화면에 추가하면 앱처럼 써요</b><br>아래 공유 버튼을 누르고 ‘홈 화면에 추가’를 골라 주세요.'
    : deferredInstall ? '<b>홈 화면에 추가하면 앱처럼 써요</b><br>설치 없이 바로 열 수 있어요.' : '<b>홈 화면에 추가하면 앱처럼 써요</b><br>브라우저 메뉴에서 ‘홈 화면에 추가’를 눌러 주세요.';
  return `<div class="install">${icon(P.home, 20, '#147550')}<div style="flex:1">${body}${!ios && deferredInstall ? '<div style="margin-top:8px"><button class="chip" data-act="install" style="background:var(--green);color:#fff;box-shadow:none">홈 화면에 추가</button></div>' : ''}</div><button class="icon-btn x" data-act="close-install" aria-label="안내 닫기">${icon(P.close, 18, '#8B95A1')}</button></div>`;
}

S.home = () => {
  const n = Object.keys(state.stamps).length;
  const surveyDone = !!state.survey;
  return `<div class="scr">
  <header class="topbar"><span class="jua" style="font-size:22px;color:var(--green)">Tailport</span><a class="icon-btn" style="margin:0 -12px 0 0" href="#/data" aria-label="정보면 보기">${icon(P.doc)}</a></header>
  <h1 style="margin-top:-4px">${esc(petName())}의 여권</h1>
  ${openingStage()}
  <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:15px;font-weight:600;color:var(--ink2)">${fmtDate(state.issuedAt)} 발급 · 도장 ${n}개</span>
    <button class="chip" style="height:40px;background:#fff" data-act="replay">${icon(P.replay, 18)}다시 열기</button></div>
  <nav class="tiles" aria-label="여권 메뉴">
    <a class="tile" href="#/data"><span class="ic">${icon(P.doc, 20)}</span>정보면</a>
    <a class="tile" href="#/stamps"><span class="ic">${icon(P.stamp, 20)}</span>도장</a>
    <a class="tile" href="#/deco"><span class="ic">${icon(P.brush, 20)}</span>꾸미기${isTester() && !state.stamps.deco ? '<span class="dot" aria-label="새 아이템"></span>' : ''}</a>
    <a class="tile" href="#/share"><span class="ic">${icon(P.insta, 20)}</span>자랑하기</a>
  </nav>
  ${testerBanner()}
  <button class="row-link" data-act="goods"><span class="t">실물 여권으로 받아 보기 <span class="tag dev">개발 중</span><span class="s">여권 수첩 · 여권 카드 · 이름표</span></span>${icon(P.chev, 18, '#8B95A1')}</button>
  ${surveyDone
    ? `<div class="row-link" style="background:transparent;padding:4px 4px 0"><span class="t muted" style="font-weight:500;font-size:14px">설문까지 해 주셔서 고마워요. 계속 편하게 써 주세요!</span></div>`
    : `<a class="row-link" href="#/survey" style="background:var(--navy);color:#fff"><span class="t">여권 만들기는 어땠나요?<span class="s" style="color:rgba(255,255,255,.75)">설문 5문항 · 약 2분</span></span>${icon(P.chev, 18, '#fff')}</a>`}
  ${installHint()}
</div>`;
};

S.data = () => {
  const p = state.pet, pr = state.profile, c = state.care;
  const allergy = [...c.allergies, c.allergyOther.trim()].filter(Boolean).join(', ') || '없어요';
  const meds = c.meds.length ? c.meds.map((m) => `${esc(m.name)} · ${esc(m.time)}`).join('<br>') : '없어요';
  const sex = `${p.sex === 'm' ? '남아' : '여아'}${p.neut ? ' · 중성화' : ''}`;
  const kv = (l, v) => `<div><div class="dp-l">${l}</div><div class="dp-v">${v}</div></div>`;
  return `<div class="scr">
  ${topbar({ back: '#/home', title: '정보면', right: `<button class="icon-btn" style="margin:0 -12px 0 0" data-act="edit-menu" aria-label="정보 고치기">${icon(P.edit)}</button>` })}
  <section class="datapage obj" aria-label="${esc(petName())} 여권 정보면">
    <div style="padding:16px 18px 6px;display:flex;justify-content:space-between;align-items:baseline;color:var(--navy)"><span class="jua" style="font-size:15px">반려동물 여권 <span style="font-family:var(--sans);font-size:11px;font-weight:600;letter-spacing:.12em">PET PASSPORT</span></span><span style="font-size:12px;font-weight:600;letter-spacing:.04em">No. ${esc(state.passportNo)}</span></div>
    <div style="display:flex;gap:14px;padding:8px 18px 14px;align-items:center">
      <img src="${photoSrc()}" alt="${esc(petName())} 여권 사진" style="width:92px;height:115px;border-radius:6px;object-fit:cover;flex:none;background:#DCE6EE">
      <div style="min-width:0"><div class="dp-l">이름 / NAME</div><div class="jua" style="font-size:30px;line-height:38px;color:var(--navy)">${esc(petName())}</div><div style="font-size:13px;font-weight:600;color:var(--navy)">${esc([p.breed || petWord(), age(p.birth)].filter(Boolean).join(' · '))}</div></div>
    </div>
    <div class="dp-grid" style="padding:0 18px 16px">
      ${kv(({ 4: '출생 연도', 7: '생년월' }[p.birth?.length] || '생년월일') + ' / BIRTH', esc(fmtBirth(p.birth)) || '-')}${kv('성별 / SEX', sex)}
      ${kv('별명 / NICK', esc(pr.nick) || '-')}${kv('털 색 / COAT', esc(coatName()))}
      ${kv('직업 / JOB', esc(pr.job) || '-')}${kv('특기 / SKILL', esc(pr.skill) || '-')}
      ${kv('발급일 / ISSUED', fmtDate(state.issuedAt))}${kv('보호자 / GUARDIAN', esc(state.guardian) || '-')}
    </div>
    <div class="mrz" aria-hidden="true" style="padding:10px 18px 14px;background:rgba(255,255,255,.45)">${mrz()}</div>
  </section>
  <section class="card" style="display:grid;gap:12px">
    <h2 style="font-size:18px">돌봄 정보</h2>
    ${[['알레르기', esc(allergy)], ['식사', `하루 ${c.meals}번 · 한 번에 ${c.gram}g`], ['매일 먹는 약', meds], ['그 밖에', esc(c.note) || '-']].map(([l, v]) => `<div style="display:flex;gap:12px;font-size:15px;line-height:22px"><span class="muted" style="width:88px;flex:none;font-weight:600">${l}</span><span style="font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere">${v}</span></div>`).join('')}
  </section>
  <button class="btn neutral" data-act="edit-menu">${icon(P.edit, 20)}정보 고치기</button>
  <button class="btn text" data-act="reset" style="color:var(--ink4);font-size:14px">처음부터 다시 만들기</button>
</div>`;
};

const STAMPS = [
  { id: 'issued', top: 'FIRST', mid: '첫 여권', color: '#B42318', what: '여권을 만들었어요', how: '' },
  { id: 'deco', top: 'STYLE', mid: '첫 꾸미기', color: '#147550', what: '여권을 꾸몄어요', how: '꾸미기에서 아이템을 장착하면 찍혀요' },
  { id: 'share', top: 'HELLO', mid: '첫 자랑', color: '#1B64DA', what: '인스타에 자랑했어요', how: '자랑하기에서 스토리에 올리면 찍혀요' },
  { id: 'tester', top: SEASON.stamp, mid: '테스터', color: '#C8323C', what: '시범 테스터가 됐어요', how: `초대 코드를 넣으면 찍혀요 · ${CONFIG.deadlineLabel}까지` },
  { id: 'survey', top: 'THANK YOU', mid: '고마워요', color: '#8A5A0B', what: '설문을 마쳤어요', how: '설문 5문항을 마치면 찍혀요' },
];

S.stamps = () => {
  const cards = STAMPS.map((s) => {
    const t = state.stamps[s.id];
    return t
      ? `<div class="stampc"><span class="ring" style="box-shadow:inset 0 0 0 2.5px ${s.color},inset 0 0 0 6px #FBF9F3,inset 0 0 0 7.5px ${s.color};color:${s.color}"><span><span style="display:block;font-size:10px;font-weight:700;letter-spacing:.12em">${s.top}</span><span class="jua" style="display:block;font-size:17px;line-height:22px">${s.mid}</span><span style="display:block;font-size:10px;font-weight:700">${fmtDate(t).slice(2)}</span></span></span><span class="what">${s.what}</span></div>`
      : `<div class="stampc off"><span class="ring"><span class="jua" style="font-size:16px">${s.mid}</span></span><span class="what" style="color:var(--ink4)">${s.how}</span></div>`;
  }).join('');
  const n = Object.keys(state.stamps).length;
  return `<div class="scr">
  ${topbar({ back: '#/home', title: '도장' })}
  <div style="display:grid;gap:6px"><h1>도장 ${n}개를 모았어요</h1><p class="sub">테스트하면서 할 일마다 도장이 찍혀요. 정식 버전에서는 돌봄을 맡길 때마다 쌓여요.</p></div>
  <div class="stamps">${cards}</div>
</div>`;
};

// ---------- decorating (20 · 22) ----------
function decoTile(it, d) {
  const on = it.id === 'bori' ? wearsFace(d) : isOn(it, d);
  let badge;
  if (it.season) badge = '<span class="badge season">히든 · 무료</span>';
  else if (it.owned) badge = '<span class="badge own">보유</span>';
  else if (!it.price) badge = '<span class="badge free">무료</span>';
  else if (isTester()) badge = `<span class="was">${won(it.price)}</span><span class="badge tfree">무료</span>`;
  else if (state.deco.bought[it.id]) badge = '<span class="badge own">보유</span>';
  else badge = `<span class="badge price">${won(it.price)}</span>`;
  return `<button class="shop-tile" data-act="deco-pick" data-v="${it.id}" aria-pressed="${on}"><span class="th">${itemThumb(it)}</span><span class="nm">${esc(itemName(it))}</span><span style="display:inline-flex;align-items:center;gap:4px">${badge}</span></button>`;
}

// Fine-tuning for the hat: heads differ, so the automatic fit can be nudged.
function hatTools() {
  const b = (v, label, txt) => `<button data-act="hat-fit" data-v="${v}" aria-label="${label}">${txt}</button>`;
  return `<div class="hat-tools" role="group" aria-label="모자 맞추기"><span>모자는 끌어서 이동</span>${b('small', '모자 작게', '−')}${b('big', '모자 크게', '＋')}${b('left', '왼쪽으로 기울이기', '↺')}${b('right', '오른쪽으로 기울이기', '↻')}${b('reset', '모자 위치 처음대로', '처음대로')}</div>`;
}

S.deco = () => {
  if (!ui.draft) ui.draft = JSON.parse(JSON.stringify(state.deco));
  const d = ui.draft, tab = ui.decoTab, tester = isTester();
  const kind = { c: 'case', h: 'charm', s: 'sticker', t: 'hat' }[tab];
  let grid;
  if (tab === 'x') {
    const hint = `<div style="grid-column:1/-1;display:flex;align-items:center;gap:6px;font-size:13px;line-height:18px;font-weight:600;color:var(--red)">${SUN}${tester ? `시즌 한정 히든 ${HIDDEN.length}개 · ${CONFIG.deadlineLabel}까지만 받을 수 있어요` : `${SEASON.name} ${HIDDEN.length}개 · 테스터 초대 코드로 열려요 · ${CONFIG.deadlineLabel}까지`}</div>`;
    grid = hint + (tester ? HIDDEN.map((it) => decoTile(it, d)).join('') : HIDDEN.map(() => `<button class="shop-tile" data-act="locked" aria-label="숨겨진 새해 아이템, 테스터에게 열려요"><span class="th" style="background:var(--red-weak)"><span class="qbox">?</span></span><span class="nm" style="color:var(--ink2)">히든 아이템</span><span class="badge lock">테스터에게 열려요</span></button>`).join(''));
  } else {
    grid = ITEMS.filter((it) => it.kind === kind && !it.season).map((it) => decoTile(it, d)).join('');
  }
  const total = ITEMS.reduce((sum, it) => {
    return sum + (isOn(it, d) ? priceOf(it) : 0);
  }, 0);
  const label = total ? `${won(total)}으로 장착하기` : tester ? '장착하기 · 테스터 무료' : '장착하기';
  const tabBtn = (t, txt) => `<button role="tab" class="${t === 'x' ? 'x' : ''}" aria-selected="${tab === t}" data-act="deco-tab" data-v="${t}">${t === 'x' ? `<span class="reddot">${txt}</span>` : txt}</button>`;
  return `<div class="scr" style="gap:10px">
  ${topbar({ back: '#/home', title: '여권 꾸미기' })}
  <div class="pv" aria-label="꾸민 여권 미리보기">${decoratedScene(document.getElementById('app').clientWidth - 40, 234, d)}</div>
  ${d.hat !== 'none' ? hatTools() : ''}
  <div class="tabs" role="tablist" aria-label="아이템 종류">${tabBtn('c', '케이스')}${tabBtn('h', '참')}${tabBtn('s', '스티커')}${tabBtn('t', '모자')}${tabBtn('x', SEASON.tab)}</div>
  ${testerBanner()}
  <div class="shop-grid" role="tabpanel">${grid}</div>
  ${tab === 't' ? `<p class="hint" style="margin:0">${esc(petName())} 얼굴 스티커가 모자를 써요. 한 번 더 누르면 벗어요.</p>` : ''}
  ${tab === 's' ? '<p class="hint" style="margin:0">스티커는 여러 개 붙일 수 있어요. 한 번 더 누르면 떼어져요.</p>' : ''}
  <div class="sticky-bottom"><button class="btn primary" data-act="deco-save" data-total="${total}">${label}</button></div>
</div>`;
};

// ---------- tester unlock (21) ----------
S.unlock = () => {
  if (!ui.codeInput && state.pendingCode) ui.codeInput = state.pendingCode;
  if (isTester()) {
    return `<div class="scr">${topbar({ back: '#/home', title: '테스터 혜택' })}
      <div style="display:grid;gap:8px;justify-items:start"><span class="tag green">${esc(state.tester.code)}</span><h1>이미 테스터 혜택을<br>받고 계세요</h1><p class="sub">프리미엄 ${PREMIUM.length}개와 ${SEASON.name} ${HIDDEN.length}개가 모두 무료예요.</p></div>
      <div class="bottom"><a class="btn primary" href="#/deco">꾸미러 가기</a></div></div>`;
  }
  const thumbs = PREMIUM.map((it) => `<div style="display:grid;gap:4px;justify-items:center;font-size:11px;font-weight:600;color:var(--ink3)"><span style="width:100%;aspect-ratio:1;border-radius:10px;background:#F2F4F6;display:grid;place-items:center;overflow:hidden"><span style="transform:scale(.62)">${itemThumb(it)}</span></span><span style="white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis">${esc(itemShort(it))}</span></div>`).join('');
  const li = (t, s) => `<li style="display:flex;gap:10px;align-items:flex-start"><span style="width:22px;height:22px;border-radius:50%;background:var(--green-weak);color:var(--green);display:grid;place-items:center;flex:none;margin-top:1px">${icon(P.check, 14, 'currentColor', '2.6')}</span><span style="font-size:15px;line-height:22px;font-weight:600">${t}<span class="hint" style="display:block;font-weight:500">${s}</span></span></li>`;
  const closed = !beforeDeadline();
  return `<div class="scr">
  ${topbar({ back: '#/home', title: '테스터 혜택' })}
  <div style="display:grid;gap:8px"><h1>체험해 주시는 분께<br>프리미엄 꾸미기를 드려요</h1><p class="sub">강아지 SNS 채널로 받은 초대 코드를 넣어 주세요.</p></div>
  <div class="field"><label class="label" for="code">초대 코드</label>
    <div style="display:flex;gap:8px"><input class="input" id="code" data-code value="${esc(ui.codeInput)}" placeholder="TAIL-SNS-0412" autocapitalize="characters" autocomplete="off" spellcheck="false" style="font-family:'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase" ${closed ? 'disabled' : ''}>
    <button class="btn weak" style="width:auto;flex:none;font-size:16px" data-act="check-code" ${closed ? 'disabled' : ''}>확인</button></div>
    <div data-code-msg>${ui.codeErr ? `<span class="err">${esc(ui.codeErr)}</span>` : ui.codeOk ? `<span style="font-size:13px;font-weight:700;color:var(--green)">${icon(P.check, 14, 'currentColor', '2.6')} 확인됐어요</span>` : closed ? `<span class="err">테스터 혜택은 ${CONFIG.deadlineLabel}까지였어요</span>` : ''}</div>
  </div>
  <section class="card" style="display:grid;gap:12px">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="font-size:18px">무료로 열리는 아이템 ${PREMIUM.length}개</h2><span style="font-size:13px;font-weight:700;color:var(--red)">${CONFIG.deadlineLabel}까지</span></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${thumbs}</div>
    <div style="display:flex;align-items:center;gap:10px;background:var(--red-weak);border-radius:14px;padding:10px 12px"><div style="flex:1"><div style="font-size:15px;font-weight:700;color:var(--red)">+ ${SEASON.name} ${HIDDEN.length}개</div><div class="hint">열어 보기 전까진 비밀이에요</div></div><span style="display:flex;gap:4px">${'<span class="qbox" style="width:28px;height:28px;font-size:16px;border-radius:8px">?</span>'.repeat(3)}</span></div>
    <p class="hint" style="margin:0">여권 카드 실물도 오픈하면 무료 (4,900원 상당 · 개발 중)</p>
  </section>
  <div style="display:grid;gap:10px"><span class="label">테스터로 해 주실 일 · ${CONFIG.deadlineLabel}까지</span>
    <ul style="margin:0;padding:0;list-style:none;display:grid;gap:12px">${li(`${CONFIG.deadlineLabel}까지 편하게 써 보기`, '여권 만들기 · 꾸미기 · 자랑하기까지')}${li('꾸민 여권 스토리에 한 번 올리기', `${esc(CONFIG.hashtag)} 태그와 함께`)}${li('마지막에 설문 5문항', '2분이면 끝나요')}</ul></div>
  <div class="sticky-bottom"><button class="btn primary" data-act="unlock" ${closed ? 'disabled' : ''}>무료로 열고 꾸미러 가기</button></div>
</div>`;
};

// ---------- share ----------
const inApp = () => /Instagram|FBAN|FBAV|KAKAOTALK|NAVER\(inapp|Line\//i.test(navigator.userAgent);
const isMobile = () => /android|iphone|ipad|ipod/i.test(navigator.userAgent);

S.share = () => {
  const v = ui.story, busy = !v || v.busy;
  const pct = Math.round((ui.storyProgress || 0) * 100);
  let preview;
  if (busy) preview = `<div style="position:relative;height:100%">${openingStage('radial-gradient(circle at 50% 55%, #2A6B4F 0, #0F5038 55%, #0A3626 100%)')}<div style="position:absolute;left:12px;right:12px;bottom:12px;background:rgba(255,255,255,.92);border-radius:12px;padding:8px 10px;font-size:12px;font-weight:700;color:var(--green)"><div style="display:flex;justify-content:space-between"><span>스토리 영상 만드는 중</span><span data-pct>${pct}%</span></div><div style="height:4px;border-radius:9px;background:var(--green-weak);margin-top:6px;overflow:hidden"><span data-bar style="display:block;height:100%;width:${pct}%;background:var(--green);transition:width .2s"></span></div></div></div>`;
  else if (v.kind === 'video') preview = `<video src="${v.url}" autoplay muted loop playsinline aria-label="${esc(petName())} 여권이 열리는 스토리 영상" style="width:100%;height:100%;object-fit:cover;display:block"></video>`;
  else preview = `<img src="${v.url}" alt="${esc(petName())} 여권 스토리 이미지" style="width:100%;height:100%;display:block">`;
  const ready = !busy;
  return `<div class="scr">
  ${topbar({ back: '#/home', title: '자랑하기' })}
  <div style="display:grid;gap:6px"><h1>인스타 스토리에<br>${esc(petName())} 여권을 자랑해요</h1><p class="sub">여권이 열리는 6초짜리 영상이에요. ${esc(CONFIG.hashtag)} 태그도 달아 주세요.</p></div>
  ${inApp() ? `<div class="install" style="background:#FFF4D6">${icon(P.share, 20, '#8A5A0B')}<div style="flex:1"><b>앱 안 브라우저에서는 영상 공유가 안 될 수 있어요</b><br>오른쪽 위 ⋯ 메뉴에서 ‘다른 브라우저로 열기’를 눌러 주세요.</div></div>` : ''}
  <div style="display:grid;place-items:center"><div class="story-box">${preview}</div></div>
  <button class="chip" data-act="copy-tag" style="justify-self:center;height:40px;background:#fff">${icon(P.copy, 16)}${esc(CONFIG.hashtag)} 복사</button>
  <div class="sticky-bottom">
    <button class="btn primary" data-act="share-story" ${ready ? '' : 'aria-disabled="true"'}>${icon(P.insta, 20)}인스타 스토리에 올리기</button>
    <button class="btn text" data-act="save-story" ${ready ? '' : 'aria-disabled="true"'}>${icon(P.download, 18)}${v && v.kind === 'image' ? '사진으로 저장' : '영상 저장'}</button>
    <p class="hint" style="text-align:center;margin:0">공유 창에서 Instagram → 스토리를 고르면 바로 올라가요</p>
  </div>
</div>`;
};

// ---------- survey ----------
S.survey = () => {
  const a = ui.answers, Q = questions(a);
  const i = Math.min(ui.surveyStep, Q.length), q = Q[i - 1];
  let body = '';
  if (q.type === 'scale') {
    body = `<div class="scale" role="radiogroup" aria-label="${esc(q.q)}">${[1, 2, 3, 4, 5].map((v) => `<button role="radio" aria-label="${v}점 · ${q.labels[v - 1]}" aria-checked="${a[q.id] === v}" aria-pressed="${a[q.id] === v}" data-act="ans" data-id="${q.id}" data-v="${v}">${v}</button>`).join('')}</div><div class="scale-ends"><span>${q.labels[0]}</span><span>${q.labels[4]}</span></div>`;
    if (q.extra) body += `<label class="field" style="margin-top:10px"><span class="label">바꾸고 싶은 점 <span class="muted" style="font-weight:500">· 선택</span></span><textarea class="input" data-ans="comment" placeholder="한 가지만 바꿀 수 있다면 무엇을 바꾸고 싶나요?" maxlength="400">${esc(a.comment || '')}</textarea></label>`;
  } else if (q.type === 'one') {
    body = `<div style="display:grid;gap:8px" role="radiogroup" aria-label="${esc(q.q)}">${q.opts.map((o) => `<button class="opt" role="radio" aria-checked="${a[q.id] === o}" aria-pressed="${a[q.id] === o}" data-act="ans" data-id="${q.id}" data-v="${esc(o)}"><span class="box" style="border-radius:50%">${icon(P.check, 14, '#fff', '2.6')}</span>${esc(o)}</button>`).join('')}</div>`;
    if (a[q.id] === '기타') body += `<label class="field"><span class="label">다른 이유 · 선택</span><textarea class="input" data-ans="other" maxlength="300" placeholder="어떤 점이었는지 알려 주세요.">${esc(a.other || '')}</textarea></label>`;
  } else {
    body = `<textarea class="input" aria-label="점수를 선택한 이유" data-ans="${q.id}" placeholder="${esc(q.ph)}" maxlength="400" style="min-height:160px">${esc(a[q.id] || '')}</textarea>`;
  }
  const ready = q.type === 'text' || a[q.id] != null;
  return `<div class="scr">
  <header class="topbar"><a class="icon-btn" href="${i === 1 ? '#/home' : '#/survey'}" data-act="${i === 1 ? '' : 'survey-back'}" aria-label="${i === 1 ? '닫기' : '이전 질문'}">${icon(i === 1 ? P.close : P.back)}</a>${progress(i, Q.length)}${stepLabel(i, Q.length)}</header>
  <h1 style="font-size:24px;line-height:32px">${esc(q.q)}</h1>
  ${q.context ? `<p class="survey-context">${esc(q.context)}</p>` : ''}
  ${body}
  ${q.type === 'text' ? '<p class="hint" style="margin:0">한 줄만 적어도 좋아요. 답하기 어렵다면 비워 두고 넘어가세요.</p>' : ''}
  <div class="sticky-bottom"><button class="btn primary" data-act="survey-next" ${ready ? '' : 'aria-disabled="true"'}>${i === Q.length ? (CONFIG.surveyEndpoint ? '답변 보내기' : '작성 완료') : '다음'}</button></div>
</div>`;
};

S.thanks = () => {
  const sent = state.survey && state.survey.sent;
  const manual = !CONFIG.surveyEndpoint || !sent;
  return `<div class="scr white">
  ${topbar({ back: '#/home', label: '닫기', close: true })}
  <div style="display:grid;justify-items:center;gap:14px;text-align:center;margin-top:24px">
    <span style="width:120px;height:120px;border-radius:50%;box-shadow:inset 0 0 0 3px #8A5A0B,inset 0 0 0 8px #fff,inset 0 0 0 10px #8A5A0B;color:#8A5A0B;display:grid;place-items:center;transform:rotate(-10deg)"><span><span style="display:block;font-size:11px;font-weight:700;letter-spacing:.14em">THANK YOU</span><span class="jua" style="display:block;font-size:22px;line-height:28px">고마워요</span><span style="display:block;font-size:11px;font-weight:700">${fmtDate(Date.now()).slice(2)}</span></span></span>
    <h1>설문까지 마쳐 주셔서<br>정말 고마워요</h1>
    <p class="sub">${manual && !sent ? '아래 버튼으로 답변을 보내 주시면 테스트가 끝나요.' : '보내 주신 답변으로 테일포트를 더 좋게 만들게요.'}<br>${CONFIG.deadlineLabel}까지 편하게 계속 써 주세요.</p>
  </div>
  <div class="bottom">
    ${manual ? `<button class="btn primary" data-act="send-answers">${icon(P.share, 20)}답변 보내기</button><button class="btn neutral" data-act="copy-answers">${icon(P.copy, 20)}답변 복사하기</button>${CONFIG.contactUrl ? `<a class="btn text" href="${esc(CONFIG.contactUrl)}" target="_blank" rel="noopener">${esc(CONFIG.contactLabel)}로 보내기</a>` : ''}` : ''}
    <a class="btn ${manual ? 'text' : 'primary'}" href="#/home">여권으로 돌아가기</a>
  </div>
</div>`;
};

// ---------- routing ----------
const FLOW = ['pet', 'photo', 'profile', 'care'];
function parse() {
  const h = location.hash.replace(/^#\/?/, '') || '';
  const [name, qs] = h.split('?');
  return { name: name || (issued() ? 'home' : 'welcome'), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}

let lastRoute = '';
function render(keepScroll = false) {
  const r = parse();
  if (!S[r.name]) return go(issued() ? '#/home' : '#/welcome');
  const after = ['issued', 'home', 'data', 'stamps', 'deco', 'unlock', 'share', 'survey', 'thanks'];
  if (!issued() && after.includes(r.name)) return go('#/welcome');
  if (issued() && (r.name === 'welcome' || (FLOW.includes(r.name) && !r.q.edit))) return go('#/home');
  const key = location.hash;
  const fresh = key !== lastRoute;
  const y = window.scrollY;
  if (fresh) {
    if (r.name !== 'deco') ui.draft = null;
    if (r.name !== 'photo') photoJob.error = '';
    if (r.name === 'share') prepareStory();
  }
  app.innerHTML = S[r.name](r.q);
  if (keepScroll && key === lastRoute) { app.firstElementChild.style.animation = 'none'; window.scrollTo(0, y); } else window.scrollTo(0, 0);
  lastRoute = key;
  fitStages(app);
  document.title = `Tailport · ${({ welcome: '시작하기', pet: '반려동물 정보', photo: '여권 사진', profile: '소개', care: '돌봄', issued: '여권 발급', home: '여권', data: '정보면', stamps: '도장', deco: '여권 꾸미기', unlock: '테스터 혜택', share: '자랑하기', survey: '설문', thanks: '고마워요' })[r.name] || ''}`;
  if (fresh) track('view', { s: r.name });
  if (fresh && r.name === 'photo') warmUp();
  if (fresh && state.photo && !stickerJob.busy && ['photo', 'deco', 'home', 'unlock'].includes(r.name)) ensureSticker();
}
const rerender = () => render(true);

// ---------- story ----------
// Makes the story video once per look of the passport (photo, info, decorations).
function storyKey() {
  return JSON.stringify([state.pet, state.profile, state.deco, state.guardian, state.passportNo, (state.photo || '').length, state.sticker && state.sticker.for]);
}
async function prepareStory() {
  const key = storyKey();
  if (ui.story && ui.storyKey === key) return;
  if (ui.story && ui.story.url) URL.revokeObjectURL(ui.story.url);
  ui.story = { busy: true }; ui.storyKey = key; ui.storyProgress = 0;
  const t0 = performance.now();
  try {
    const r = await makeStoryVideo((p) => {
      ui.storyProgress = p;
      const pct = app.querySelector('[data-pct]'), bar = app.querySelector('[data-bar]');
      if (pct) pct.textContent = `${Math.round(p * 100)}%`;
      if (bar) bar.style.width = `${Math.round(p * 100)}%`;
    });
    if (ui.storyKey !== key) return;
    ui.story = { ...r, url: URL.createObjectURL(r.blob), busy: false };
    track('story_made', { kind: r.kind, ext: r.ext, ms: Math.round(performance.now() - t0), kb: Math.round(r.blob.size / 1024) });
  } catch (e) {
    console.error(e); ui.story = null; ui.storyKey = '';
    toast('영상을 만들지 못했어요. 다시 열어 주세요');
  }
  if (parse().name === 'share') rerender();
}

function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

// ---------- survey payload ----------
function surveyPayload() {
  const ev = state.events;
  const first = (e) => { const x = ev.find((v) => v.e === e); return x ? new Date(x.t).toISOString() : null; };
  const count = (e) => ev.filter((v) => v.e === e).length;
  return {
    at: new Date().toISOString(),
    code: state.tester ? state.tester.code : null,
    species: state.pet.species,
    surveyVersion: state.survey ? state.survey.version || 1 : SURVEY_VERSION,
    answers: state.survey ? state.survey.answers : ui.answers,
    funnel: {
      started: first('start'), issued: state.issuedAt ? new Date(state.issuedAt).toISOString() : null,
      photo: !!state.photo, decoSaved: count('deco_save'), shared: count('share'), saved: count('save_story'),
      paidIntent: count('paid_intent'), goodsAlert: count('goods_alert'), seasonLockedTap: count('season_locked'),
      equipped: { case: state.deco.case, charm: state.deco.charm, hat: state.deco.hat, stickers: Object.keys(state.deco.stickers).filter((k) => state.deco.stickers[k]) },
    },
    standalone: matchMedia('(display-mode: standalone)').matches || !!navigator.standalone,
    ua: navigator.userAgent.slice(0, 120),
  };
}
function answersText() {
  const lines = answerLines(state.survey || { version: SURVEY_VERSION, answers: ui.answers });
  return `[테일포트 시범 테스트 설문]${state.tester ? ` ${state.tester.code}` : ''}\n\n${lines.join('\n\n')}`;
}
async function sendSurvey() {
  if (!CONFIG.surveyEndpoint) return false;
  try {
    await fetch(CONFIG.surveyEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(surveyPayload()) });
    state.survey.sent = Date.now(); save();
    return true;
  } catch { return false; }
}

// ---------- sheets ----------
function goodsSheet() {
  openSheet(`<span class="s-ic" style="background:#FFF4D6;color:#B7791F">${icon(P.wrench, 30)}</span>
    <h2>실물 여권은 아직 개발 중이에요</h2>
    <p class="sub">지금은 시범 테스트 기간이라 주문을 받지 않아요.<br>준비되면 가장 먼저 알려 드릴게요.</p>
    <div class="note">테스터 혜택인 여권 카드 무료 제작은 오픈하면 그대로 드려요</div>
    <div class="btns"><button class="btn primary" data-act="goods-alert">오픈 알림 받기</button><button class="btn text" data-act="sheet-close">여권으로 돌아가기</button></div>`, { label: '실물 여권 개발 중 안내' });
}

function paySheet(total) {
  openSheet(`<span class="s-ic" style="background:#FFF4D6;color:#B7791F">${icon(P.lock, 30)}</span>
    <h2>결제는 아직 준비 중이에요</h2>
    <p class="sub">고른 유료 아이템은 ${won(total)}이에요. 시범 테스트 동안은<br>테스터 초대 코드로 무료로 열 수 있어요.</p>
    <div class="btns">${beforeDeadline() ? '<a class="btn primary" href="#/unlock" data-act="sheet-close-nav">초대 코드 넣기</a>' : ''}<button class="btn neutral" data-act="deco-free-only">무료 아이템만 장착하기</button><button class="btn text" data-act="sheet-close">더 둘러볼게요</button></div>`, { label: '결제 준비 중 안내' });
}

function coatSheet() {
  openSheet(`<h2>털 색 추가하기</h2>
    <div style="display:flex;gap:12px;width:100%;align-items:center">
      <label style="width:64px;height:64px;border-radius:50%;overflow:hidden;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);position:relative" aria-label="색 고르기"><input type="color" value="#C08A5B" data-coat-color style="position:absolute;inset:-10px;width:84px;height:84px;border:0;padding:0;cursor:pointer"></label>
      <input class="input" data-coat-name placeholder="색 이름 (예: 초코, 은빛)" maxlength="8" style="flex:1">
    </div>
    <p class="hint" style="margin:0">동그라미를 눌러 털 색과 가장 비슷한 색을 골라 주세요.</p>
    <div class="btns"><button class="btn primary" data-act="coat-save">추가하기</button><button class="btn text" data-act="sheet-close">닫기</button></div>`, { label: '털 색 추가' });
}

function medSheet() {
  openSheet(`<h2>약 추가하기</h2>
    <input class="input" data-med-name placeholder="약 이름 (예: 관절약)" maxlength="16">
    <input class="input" data-med-time placeholder="먹는 때 (예: 아침 9시)" maxlength="16">
    <div class="btns"><button class="btn primary" data-act="med-save">추가하기</button><button class="btn text" data-act="sheet-close">닫기</button></div>`, { label: '약 추가' });
}

function editMenu() {
  const row = (href, t, s) => `<a class="row-link" href="${href}" data-act="sheet-close-nav" style="background:#F9FAFB"><span class="t">${t}<span class="s">${s}</span></span>${icon(P.chev, 18, '#8B95A1')}</a>`;
  openSheet(`<h2>무엇을 고칠까요?</h2><div style="display:grid;gap:8px;width:100%;text-align:left">
    ${row('#/pet?edit=1', '기본 정보', '이름 · 품종 · 생일 · 성별 · 보호자')}${row('#/photo?edit=1', '여권 사진', '사진 바꾸기')}${row('#/profile?edit=1', '소개', '별명 · 털 색 · 직업 · 특기')}${row('#/care?edit=1', '돌봄 정보', '알레르기 · 식사 · 약')}</div>
    <div class="btns"><button class="btn text" data-act="sheet-close">닫기</button></div>`, { label: '정보 고치기' });
}

function resetSheet() {
  openSheet(`<h2>처음부터 다시 만들까요?</h2><p class="sub">이 휴대폰에 저장된 여권과 꾸미기, 도장이 모두 지워져요. 되돌릴 수 없어요.</p>
    <div class="btns"><button class="btn red" data-act="reset-yes">모두 지우고 다시 만들기</button><button class="btn text" data-act="sheet-close">그대로 둘게요</button></div>`, { label: '다시 만들기 확인' });
}

// ---------- actions ----------
const setPath = (path, v) => { const ks = path.split('.'); let o = state; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = v; };
const getPath = (path) => path.split('.').reduce((o, k) => o[k], state);

const A = {
  'birth-open': (el) => {
    birthStep = el.dataset.v;
    openSheet('<div data-birth-sheet class="birth-sheet"></div>', { label: '생년월일 고르기' });
    drawBirthSheet();
  },
  'birth-step': (el) => { birthStep = el.dataset.v; drawBirthSheet(true); },
  'birth-pick': (el) => {
    const parts = state.pet.birth.split('-').map(Number), at = ['year', 'month', 'day'].indexOf(birthStep);
    parts[at] = +el.dataset.v;
    state.pet.birth = birthFromParts(...parts);
    save(); rerender();
    if (birthStep === 'day') return closeBirthSheet();
    birthStep = birthStep === 'year' ? 'month' : 'day';
    drawBirthSheet(true);
  },
  'birth-done': () => closeBirthSheet(),
  'birth-clear': () => { state.pet.birth = ''; birthStep = 'year'; save(); rerender(); closeBirthSheet(); },
  species: (el) => { state.pet.species = el.dataset.v; save(); rerender(); },
  sex: (el) => { state.pet.sex = el.dataset.v; save(); rerender(); },
  neut: () => { state.pet.neut = !state.pet.neut; save(); rerender(); },
  next: (el) => {
    if (el.getAttribute('aria-disabled') === 'true') { const need = el.dataset.need; if (need) { toast('이름을 넣어 주세요'); app.querySelector(`[data-bind="${need}"]`)?.focus(); } return; }
    if (parse().name === 'pet' && !state.events.some((e) => e.e === 'start')) track('start');
    go(el.dataset.to);
  },
  'edit-done': (el) => {
    if (el.getAttribute('aria-disabled') === 'true') { toast('이름을 넣어 주세요'); return; }
    save(); toast('저장했어요'); go('#/data');
  },
  pick: (el) => { const k = el.dataset.key; state.profile[k] = state.profile[k] === el.dataset.v ? '' : el.dataset.v; save(); rerender(); },
  coat: (el) => { state.profile.coat = +el.dataset.v; save(); rerender(); },
  'add-coat': () => coatSheet(),
  'coat-save': () => {
    const root = document.getElementById('sheet-root');
    const name = root.querySelector('[data-coat-name]').value.trim(), color = root.querySelector('[data-coat-color]').value;
    if (!name) { toast('색 이름을 넣어 주세요'); return; }
    state.profile.customCoats.push({ name, a: color, b: color });
    state.profile.coat = coatList().length - 1;
    save(); closeSheet(); rerender();
  },
  allergy: (el) => { const a = state.care.allergies, v = el.dataset.v; state.care.allergies = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; save(); rerender(); },
  step: (el) => {
    const k = el.dataset.key, d = +el.dataset.d, c = state.care;
    c[k] = k === 'meals' ? Math.min(6, Math.max(1, c[k] + d)) : Math.min(990, Math.max(10, c[k] + d));
    save(); rerender();
  },
  'add-med': () => medSheet(),
  'med-save': () => {
    const root = document.getElementById('sheet-root');
    const name = root.querySelector('[data-med-name]').value.trim(), time = root.querySelector('[data-med-time]').value.trim();
    if (!name) { toast('약 이름을 넣어 주세요'); return; }
    state.care.meds.push({ name, time: time || '시간 미정' }); save(); closeSheet(); rerender();
  },
  'del-med': (el) => { state.care.meds.splice(+el.dataset.v, 1); save(); rerender(); },
  issue: () => {
    ensurePassportNo();
    state.issuedAt = Date.now();
    stamp('issued');
    track('issued');
    if (state.pendingCode) { const r = checkCode(state.pendingCode); if (r.ok) { state.tester = { code: r.code, at: Date.now() }; stamp('tester'); track('tester', { code: r.code, via: 'link' }); } delete state.pendingCode; }
    save();
    go('#/issued');
  },
  replay: () => replay(app),
  goods: () => { track('goods_open'); goodsSheet(); },
  'goods-alert': () => { state.goodsAlert = Date.now(); track('goods_alert'); save(); closeSheet(); toast('오픈하면 초대받은 채널로 알려 드릴게요'); },
  'sheet-close': () => closeSheet(),
  'sheet-close-nav': () => closeSheet(),
  'edit-menu': () => editMenu(),
  reset: () => resetSheet(),
  'reset-yes': () => { reset(); closeSheet(); ui.draft = null; ui.answers = {}; ui.surveyStep = 1; go('#/welcome'); },
  'close-install': () => { state.installHintClosed = true; save(); rerender(); },
  install: async () => { if (!deferredInstall) return; deferredInstall.prompt(); const r = await deferredInstall.userChoice; track('install', { r: r.outcome }); deferredInstall = null; rerender(); },

  // decorating
  'deco-tab': (el) => { ui.decoTab = el.dataset.v; rerender(); },
  'deco-pick': (el) => {
    const it = ITEMS.find((x) => x.id === el.dataset.v), d = ui.draft;
    if (it.id === 'bori' && wearsFace(d)) { d.stickers.bori = false; d.hat = 'none'; }
    else if (it.kind === 'sticker') d.stickers[it.id] = !d.stickers[it.id];
    else if (it.kind === 'hat') d.hat = d.hat === it.id ? 'none' : it.id;
    else d[it.kind] = it.id;
    if (!isFree(it)) track('paid_try', { i: it.id });
    rerender();
  },
  'hat-fit': (el) => {
    const f = ui.draft.hatFit = { x: 0, y: 0, s: 1, r: 0, ...ui.draft.hatFit }, v = el.dataset.v;
    if (v === 'small') f.s = Math.max(0.5, f.s - 0.08);
    if (v === 'big') f.s = Math.min(2, f.s + 0.08);
    if (v === 'left') f.r = Math.max(-45, f.r - 5);
    if (v === 'right') f.r = Math.min(45, f.r + 5);
    if (v === 'reset') ui.draft.hatFit = {};
    rerender();
  },
  locked: () => {
    track('season_locked');
    openSheet(`<span class="s-ic" style="background:var(--red-weak)"><span class="qbox">?</span></span><h2>${SEASON.name} 아이템이에요</h2><p class="sub">강아지 SNS 채널에서 받은 테스터 초대 코드를 넣으면 ${HIDDEN.length}개가 모두 열려요. ${CONFIG.deadlineLabel}까지만 받을 수 있어요.</p>
      <div class="btns">${beforeDeadline() ? '<a class="btn red" href="#/unlock" data-act="sheet-close-nav">초대 코드 넣기</a>' : ''}<button class="btn text" data-act="sheet-close">닫기</button></div>`, { label: '히든 아이템 안내' });
  },
  'deco-save': (el) => {
    const total = +el.dataset.total;
    if (total) { track('paid_intent', { won: total }); paySheet(total); return; }
    state.deco = JSON.parse(JSON.stringify(ui.draft));
    const first = stamp('deco');
    track('deco_save', { c: state.deco.case, h: state.deco.charm, t: state.deco.hat, s: Object.keys(state.deco.stickers).filter((k) => state.deco.stickers[k]).join(',') });
    save(); ui.draft = null;
    toast(first ? '장착했어요 · 첫 꾸미기 도장을 찍었어요' : '장착했어요');
    go('#/home');
  },
  'deco-free-only': () => {
    const d = ui.draft;
    for (const it of ITEMS) {
      if (isFree(it)) continue;
      if (it.kind === 'sticker') delete d.stickers[it.id];
      else if (d[it.kind] === it.id) d[it.kind] = it.kind === 'case' ? 'navy' : 'none';
    }
    closeSheet(); rerender(); toast('유료 아이템을 뺐어요');
  },

  // tester
  'check-code': () => {
    const r = checkCode(ui.codeInput);
    ui.codeErr = r.ok ? '' : r.msg; ui.codeOk = r.ok;
    if (r.ok) ui.codeInput = r.code;
    rerender();
  },
  unlock: () => {
    const r = checkCode(ui.codeInput);
    if (!r.ok) { ui.codeErr = r.msg; ui.codeOk = false; rerender(); app.querySelector('[data-code]')?.focus(); return; }
    state.tester = { code: r.code, at: Date.now() };
    delete state.pendingCode;
    stamp('tester'); track('tester', { code: r.code, via: 'input' }); save();
    ui.decoTab = 'x'; ui.draft = null;
    toast('테스터 혜택이 열렸어요!');
    go('#/deco');
  },

  // share
  'copy-tag': async () => { try { await navigator.clipboard.writeText(CONFIG.hashtag); toast('태그를 복사했어요'); } catch { toast(CONFIG.hashtag); } },
  'share-story': async () => {
    const v = ui.story;
    if (!v || v.busy) { toast('영상을 만들고 있어요. 잠시만요'); return; }
    const type = v.kind === 'video' ? `video/${v.ext}` : 'image/png';
    const file = new File([v.blob], `tailport-${state.passportNo}.${v.ext}`, { type });
    // Copy the hashtag without awaiting first: iOS only opens the share sheet straight from the tap.
    const copyTag = () => { try { navigator.clipboard.writeText(CONFIG.hashtag).catch(() => {}); } catch { /* optional */ } };
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        const sharing = navigator.share({ files: [file] });
        copyTag();
        await sharing;
        track('share', { kind: v.kind });
        toast(stamp('share') ? '첫 자랑 도장을 찍었어요 · 태그도 복사해 뒀어요' : '태그도 복사해 뒀어요');
        save();
        return;
      } catch (e) { if (e.name === 'AbortError') return; console.warn('share failed', e); }
    }
    // No file sharing here (desktop, some in-app browsers): save it, then open Instagram's story camera.
    copyTag();
    downloadBlob(v.blob, file.name);
    track('share', { kind: v.kind, via: 'download' }); stamp('share'); save();
    if (isMobile()) {
      toast('저장했어요. 인스타 스토리에서 방금 영상을 골라 주세요');
      setTimeout(() => { location.href = 'instagram://story-camera'; }, 900);
    } else toast('저장했어요. 휴대폰으로 옮겨 인스타 스토리에 올려 주세요');
  },
  'save-story': () => {
    const v = ui.story;
    if (!v || v.busy) return;
    downloadBlob(v.blob, `tailport-${state.passportNo}.${v.ext}`);
    track('save_story', { kind: v.kind });
    toast(v.kind === 'video' ? '영상을 저장했어요' : '사진을 저장했어요');
  },

  // survey
  ans: (el) => {
    const q = questions(ui.answers)[ui.surveyStep - 1], value = el.dataset.v;
    if (el.dataset.id !== q.id) return;
    if (q.id === 'stage' && ui.answers.stage !== value) {
      delete ui.answers.helpful;
      delete ui.answers.barrier;
      delete ui.answers.other;
    }
    if (['helpful', 'barrier'].includes(q.id) && value !== '기타') delete ui.answers.other;
    ui.answers[q.id] = q.type === 'scale' ? +value : value;
    rerender();
  },
  'survey-back': () => { ui.surveyStep = Math.max(1, ui.surveyStep - 1); rerender(); },
  'survey-next': async (el) => {
    if (el.getAttribute('aria-disabled') === 'true') { toast('하나를 골라 주세요'); return; }
    if (ui.surveyStep < questions(ui.answers).length) { ui.surveyStep++; rerender(); window.scrollTo(0, 0); return; }
    state.survey = { version: SURVEY_VERSION, answers: { ...ui.answers }, at: Date.now() };
    stamp('survey'); track('survey'); save();
    if (CONFIG.surveyEndpoint) { el.setAttribute('aria-disabled', 'true'); el.textContent = '보내는 중…'; const ok = await sendSurvey(); if (!ok) toast('전송이 안 됐어요. 다음 화면에서 다시 보내 주세요'); }
    go('#/thanks');
  },
  'send-answers': async () => {
    const text = answersText() + `\n\n[참고 데이터]\n${JSON.stringify(surveyPayload().funnel)}`;
    if (navigator.share) { try { await navigator.share({ text }); state.survey.sent = Date.now(); save(); rerender(); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); toast('답변을 복사했어요. DM에 붙여 넣어 주세요'); } catch { toast('복사하지 못했어요'); }
  },
  'copy-answers': async () => {
    try { await navigator.clipboard.writeText(answersText() + `\n\n[참고 데이터]\n${JSON.stringify(surveyPayload().funnel)}`); toast('답변을 복사했어요. DM에 붙여 넣어 주세요'); } catch { toast('복사하지 못했어요'); }
  },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !el.dataset.act) return;
  const fn = A[el.dataset.act];
  if (!fn) return;
  if (el.tagName !== 'A') e.preventDefault();
  if (el.tagName === 'A' && el.dataset.act === 'survey-back') e.preventDefault();
  fn(el);
});
document.getElementById('sheet-root').addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = A[el.dataset.act];
  if (fn) { if (el.tagName !== 'A') e.preventDefault(); fn(el); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.bind) {
    setPath(el.dataset.bind, el.value);
    save();
    if (el.dataset.pvKey) {
      const pv = app.querySelector(`[data-pv="${el.dataset.pvKey}"]`);
      if (pv) pv.textContent = el.value.trim() || '-';
      app.querySelectorAll(`[data-act="pick"][data-key="${el.dataset.pvKey}"]`).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === el.value)));
    }
    if (el.dataset.bind === 'pet.name') {
      const btn = app.querySelector('[data-need="pet.name"]');
      if (btn) { if (el.value.trim()) btn.removeAttribute('aria-disabled'); else btn.setAttribute('aria-disabled', 'true'); }
    }
  }
  if (el.dataset.code !== undefined) {
    ui.codeInput = el.value.toUpperCase(); ui.codeErr = ''; ui.codeOk = false;
    const msg = app.querySelector('[data-code-msg]'); if (msg) msg.innerHTML = '';
  }
  if (el.dataset.ans) ui.answers[el.dataset.ans] = el.value.trim();
});
app.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset.code !== undefined) { e.preventDefault(); A['check-code'](); }
});
app.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.photo === undefined || !el.files?.[0] || photoJob.status) return;
  const file = el.files[0], route = location.hash;
  photoJob.status = '사진을 불러오고 있어요…';
  photoJob.error = '';
  rerender();
  try {
    const photo = await readPhoto(file, () => {
      photoJob.status = '이 기기에서 HEIC 사진을 변환하고 있어요…';
      if (location.hash === route) rerender();
    });
    if (location.hash !== route) return;
    state.photo = photo;
    state.sticker = null;
    track('photo');
    ensureSticker();
  } catch {
    photoJob.error = photoJob.status.includes('HEIC')
      ? 'HEIC 사진을 열지 못했어요. 인터넷 연결을 확인하거나 JPG로 다시 시도해 주세요.'
      : '사진을 열지 못했어요. 다른 사진으로 다시 시도해 주세요.';
  } finally {
    photoJob.status = '';
    if (parse().name === 'photo') rerender();
  }
});

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (parse().name === 'home') rerender(); });
window.addEventListener('hashchange', () => { closeSheet(); render(); });
window.addEventListener('resize', () => fitStages(app));

// invite code from the link, e.g. https://…/tailport/?code=TAIL-SNS-0412
const params = new URLSearchParams(location.search);
if (params.get('code')) {
  const code = params.get('code').trim().toUpperCase();
  if (!state.tester) { state.pendingCode = code; ui.codeInput = code; track('invite_link', { code }); save(); }
  history.replaceState(null, '', location.pathname + location.hash);
}

if (!location.hash) location.replace(`#/${issued() ? 'home' : 'welcome'}`);
document.fonts?.ready.then(() => fitStages(app));
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Dragging the hat in the preview. Moves both hat layers live and writes the draft when the finger lifts.
document.addEventListener('pointerdown', (e) => {
  const grab = e.target.closest?.('.pv .hat-grab');
  if (!grab || !ui.draft) return;
  e.preventDefault();
  const layers = [...document.querySelectorAll('.pv .hat-piece')], from = layers.map((l) => [parseFloat(l.style.left), parseFloat(l.style.top)]);
  const lim = (v) => Math.max(-60, Math.min(60, v)), at = { x: 0, y: 0, ...ui.draft.hatFit };
  let dx = 0, dy = 0;
  const move = (m) => {
    if (m.pointerId !== e.pointerId) return;
    dx = lim(at.x + m.clientX - e.clientX) - at.x; dy = lim(at.y + m.clientY - e.clientY) - at.y;
    layers.forEach((l, i) => { l.style.left = `${from[i][0] + dx}px`; l.style.top = `${from[i][1] + dy}px`; });
  };
  const end = (m) => {
    if (m.pointerId !== e.pointerId) return;
    for (const [t, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) document.removeEventListener(t, f);
    if (ui.draft && (dx || dy)) { ui.draft.hatFit = { s: 1, r: 0, ...ui.draft.hatFit, x: at.x + dx, y: at.y + dy }; rerender(); }
  };
  for (const [t, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) document.addEventListener(t, f);
});
