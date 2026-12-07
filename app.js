import { additionalSubjects, additionalQuestions } from './question-bank.js';

const subjects=[{name:'회로이론',desc:'전기 회로의 기초부터 교류 회로까지',icon:'⌁',tag:'전기 · 전자',color:'#edf3e8'},{name:'전자기학',desc:'전기장과 자기장, 전자기 유도 이해하기',icon:'◎',tag:'전기 · 전자',color:'#edf0f6'},{name:'전기기기',desc:'변압기, 직류기 및 교류기의 원리',icon:'⚙',tag:'전기 · 전자',color:'#f8f0e4'},{name:'제어공학',desc:'자동제어 시스템과 안정도 분석',icon:'⌘',tag:'전기 · 전자',color:'#f0edf5'}];
const questions = [];
const demoQuestion = {
  q: '2 + 3의 값은?',
  o: ['4', '5', '6', '7'],
  a: 1,
  e: '2에 3을 더하면 5입니다. 실제 CBT에서도 제출 후 같은 위치에 해설이 표시됩니다.',
};
subjects.push(...additionalSubjects);
questions.push(...additionalQuestions);
const subjectOrder = [4, 2, 5, 6, 7, 3];
const activeQuestionIds = subjectOrder.flatMap(subject =>
  questions.flatMap((question, id) => question.s === subject ? [id] : [])
);
const minutes = Math.ceil(activeQuestionIds.length * 1.25);

let saved;try{saved=JSON.parse(localStorage.getItem('jeongong-on')||'{}')}catch{saved={}}let state={history:[],wrong:[],materials:[],...saved};state.wrong=state.wrong.filter(id=>questions[id]);let page='dashboard',quiz=null,timer=null,modal=null;const app=document.querySelector('#app');const icons=['▦','▤','▣','↺','▥'];const names=['대시보드','나의 전공자료','CBT 모의시험','오답노트','학습 기록'];const keys=['dashboard','materials','exam','wrong','history'];const persist=()=>localStorage.setItem('jeongong-on',JSON.stringify(state));const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){let total=state.history.reduce((n,h)=>n+h.count,0),correct=state.history.reduce((n,h)=>n+h.correct,0);app.innerHTML=`<aside class="sidebar"><a href="#" class="brand" aria-label="전공온 홈"><span class="brandmark">▧</span><span class="brandname">전공<small>온</small></span></a><div class="workspace"><span style="font-size:21px">▱</span><div><b>나의 학습 공간</b><span class="muted">전공 실력을 차곡차곡</span></div><span style="margin-left:auto;color:#a1aa9e">⌄</span></div><div class="navlabel">MY LEARNING</div><nav>${names.map((n,i)=>`<button class="nav ${page===keys[i]?'active':''}" data-page="${keys[i]}"><span>${icons[i]}</span><span class="navtext">${n}</span>${i===3?`<span class="badge">${state.wrong.length}</span>`:''}</button>`).join('')}</nav><div class="sidebar-bottom"><div class="help"><b>작은 꾸준함이 만드는 큰 변화 🌱</b><p>하루 한 문제부터 시작해 보세요.<br>전공온이 함께할게요.</p><button id="help">이용 가이드 ↗</button></div><div class="profile"><div class="avatar">나</div><div><b>나의 프로필</b><br><span class="muted">오늘도 성장하는 중</span></div><span style="margin-left:auto;color:#a0a99d">⌄</span></div></div></aside><main class="main"><header class="topbar"><div>나의 학습 공간 <span style="color:#bcc4ba;margin:0 12px">/</span> <b>${names[keys.indexOf(page)]}</b></div><div class="right"><span class="date">${new Intl.DateTimeFormat('ko-KR',{dateStyle:'long',timeZone:'Asia/Seoul'}).format(new Date())}</span><button id="notice" aria-label="알림">♧</button><span style="height:20px;border-left:1px solid #e5e9e2"></span><span class="top-avatar">나</span></div></header><div class="content"><div class="heading"><div><div class="eyebrow">YOUR OWN LEARNING JOURNEY</div><h1>${page==='dashboard'?'오늘도, 한 걸음 더 🌿':names[keys.indexOf(page)]}</h1><p class="intro">${page==='dashboard'?'차곡차곡 쌓이는 지식, 나만의 속도로 전공 실력을 키워보세요.':'나의 자료와 학습 기록으로 더 단단하게 준비하세요.'}</p></div><button class="btn" id="upload">＋ 전공자료 등록</button></div>${page==='dashboard'?dashboard(total,correct):other()}<footer class="footer"><span>전공온 · 배움이 쌓이는 나만의 공간</span><span>6과목 CBT 학습 &nbsp; · &nbsp; 기록은 이 브라우저에 저장됩니다</span></footer></div></main><div id="modal-root"></div>`;bind()}
function dashboard(total,correct){return `<section class="hero"><div class="hero-text"><span class="pill">나만의 전공 학습 파트너</span><h2>읽는 공부에서, 풀어보는 공부로.<br>전공 지식을 내 실력으로 만드세요.</h2><p>전공자료를 모으고, CBT로 확인하고, 오답까지 꼼꼼하게.</p><button class="btn primary" data-start="all" ${activeQuestionIds.length?'':'disabled'}>${activeQuestionIds.length?'CBT 학습 시작하기 ↗':'문제 등록 대기 중'}</button> <button class="btn" data-start="demo">풀이 화면 체험</button></div><div class="hero-art" aria-hidden="true"><div class="orb"></div><span class="spark">✧</span><div class="paper"><strong>CBT</strong><i></i><i style="width:55px"></i><i></i></div><div class="book"></div><div class="leaf">❧</div></div></section><div class="stats">${[['▤','등록한 전공자료',state.materials.length,'개','나만의 지식 창고'],['✓','풀어본 문제',total,'문제','한 문제씩, 탄탄하게'],['◎','평균 정답률',total?Math.round(correct/total*100):0,'%','실력을 확인해 보세요'],['◷','완료한 학습',state.history.length,'회','<em>오늘도 꾸준히</em> 학습해요']].map(v=>`<div class="stat"><div class="stat-icon">${v[0]}</div><div class="stat-label">${v[1]}</div><strong>${v[2]}<small>${v[3]}</small></strong><div class="stat-foot">${v[4]}</div></div>`).join('')}</div><div class="columns"><div><div class="section-title"><h2>나의 과목별 학습</h2><button data-page="exam">전체 보기 ↗</button></div><div class="section-sub" style="margin-top:-8px;margin-bottom:18px">원하는 과목을 선택하고 학습을 이어가세요.</div><div class="subjects">${cards()}</div><section class="recent"><div class="section-title"><h2>최근 학습 기록</h2><button data-page="history">전체 보기 ↗</button></div>${historyTable(3)}</section></div><aside class="aside"><div class="panel"><div style="display:flex;justify-content:space-between"><h3>이번 주 학습</h3><span class="muted">${new Intl.DateTimeFormat('ko-KR',{month:'long',timeZone:'Asia/Seoul'}).format(new Date())}</span></div><p>꾸준히 쌓아가는 나의 학습 습관</p><div class="week">${['월','화','수','목','금','토','일'].map((d,i)=>{const today=(new Date().getUTCDay()+6)%7;const done=state.history.some(h=>(new Date(h.date).getUTCDay()+6)%7===i && Date.now()-new Date(h.date).getTime()<7*86400000);return `<div class="day">${d}<div class="dot ${done?'done':''} ${i===today?'today':''}">${done?'✓':i===today?'·':''}</div></div>`}).join('')}</div><div class="streak">🌱 오늘의 학습, <b>${state.history.filter(h=>new Date(h.date).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})===new Date().toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})).length}회 완료</b></div></div><div class="panel review-panel"><h3>↺ &nbsp; 다시 보면, 내 것이 돼요</h3><p>틀린 문제를 한 번 더 확인해 보세요.</p><div class="review-count"><span>복습을 기다리는 문제</span><strong>${state.wrong.length}<small style="font-size:11px;margin-left:4px">문제</small></strong></div><button class="btn" data-page="wrong">오답노트 복습하기 →</button></div><div style="padding:5px 12px;color:#99a28f;font-size:10px;line-height:1.9">✦ &nbsp; TODAY’S TIP<br><span style="color:#7d8c76">정답을 맞히는 것보다, 이유를 이해하는 것이 더 오래 기억에 남아요.</span></div></aside></div>`}
function cards(){return subjectOrder.map(i=>{const s=subjects[i];const attempts=state.history.filter(h=>h.subject===s.name);
const subjectIds=activeQuestionIds.filter(id=>questions[id].s===i);
const answeredIds=new Set(state.history.flatMap(h=>h.answeredIds??[]));
const progress=Math.round(subjectIds.filter(id=>answeredIds.has(id)).length/(subjectIds.length||1)*100);return `<article class="subject"><div class="subject-top"><span class="subject-icon" style="background:${s.color}">${s.icon}</span><span class="tag">${s.tag}</span></div><h3>${s.name}</h3><p>${s.desc}</p><div class="progress-label"><span>학습 진행률</span><b>${progress}%</b></div><div class="progress"><div style="width:${progress}%"></div></div><div class="subject-bottom"><span>${questions.filter(q=>q.s===i).length}문제 · ${attempts.length}회 학습</span><button data-start="${i}" ${subjectIds.length?'':'disabled'}>${subjectIds.length?'학습하기 →':'준비 중'}</button></div></article>`}).join('')}
function historyTable(limit=100){return state.history.length?`<table class="table"><thead><tr><th>학습 과목</th><th>학습일</th><th>풀이 문제</th><th>정답률</th></tr></thead><tbody>${state.history.slice(0,limit).map(h=>`<tr><td>${esc(h.subject)}</td><td>${new Date(h.date).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})}</td><td>${h.correct} / ${h.count}</td><td class="history-score">${Math.round(h.correct/h.count*100)}%</td></tr>`).join('')}</tbody></table>`:'<div class="panel empty">아직 학습 기록이 없어요. 첫 번째 CBT 학습을 시작해 보세요. 🌱</div>'}
function other(){if(page==='exam')return `<div class="hero"><div class="hero-text"><span class="pill">CBT PRACTICE</span><h2>실전처럼 풀고, 확실하게 이해하기</h2><p>${activeQuestionIds.length?`6과목 ${activeQuestionIds.length}문제 · 제한시간 ${minutes}분 · 제출 후 해설 제공`:'아직 등록된 문제가 없습니다.'}</p><button class="btn primary" data-start="all" ${activeQuestionIds.length?'':'disabled'}>전체 과목 모의시험 시작 →</button> <button class="btn" data-start="demo">풀이 화면 체험</button></div></div><div class="subjects">${cards()}</div>`;if(page==='history')return historyTable();if(page==='wrong')return state.wrong.length?`<div class="section-title"><h2>복습할 문제 ${state.wrong.length}개</h2><button class="btn primary" data-start="wrong">오답 다시 풀기 →</button></div>${state.wrong.map(id=>`<div class="panel"><span class="pill">${subjects[questions[id].s].name}</span><h3 style="margin-top:16px">${questions[id].q}</h3><details><summary style="font-size:12px;cursor:pointer;color:#58835b">정답과 해설 확인</summary><div class="answer-box">정답: ${questions[id].o[questions[id].a]}<br>${questions[id].e}</div></details></div>`).join('')}`:'<div class="panel empty">아직 오답이 없어요. 문제를 풀면 틀린 문제가 여기에 모입니다.</div>';return `<div class="panel"><h3>나만의 자료 보관함</h3><p>텍스트·PDF 자료의 파일명을 등록하고, 텍스트 자료는 내용을 확인할 수 있어요.<br>현재 버전은 자료에서 문제를 자동 생성하지 않습니다. 강의자료를 바탕으로 문제를 등록하면 과목별 학습을 시작할 수 있어요.</p></div>${state.materials.length?state.materials.map((m,i)=>`<div class="panel" style="display:flex;justify-content:space-between;align-items:center"><div><h3>▤ &nbsp; ${esc(m.name)}</h3><p>${esc(m.subject)} · ${esc(m.date)} · ${m.text?'텍스트 내용 저장됨':'파일 정보 저장됨'}</p></div><div><button class="btn" data-material="${i}">보기</button> <button class="btn" data-delete="${i}" aria-label="자료 삭제">×</button></div></div>`).join(''):'<div class="panel empty">첫 전공자료를 등록하고 나만의 자료실을 만들어보세요.<br><button class="btn primary" id="empty-upload" style="margin-top:18px">＋ 자료 등록하기</button></div>'}`}
function bind(){document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page;render();window.scrollTo(0,0)});document.querySelector('.brand').onclick=e=>{e.preventDefault();page='dashboard';render()};document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start));document.querySelector('#upload').onclick=upload;document.querySelector('#empty-upload')?.addEventListener('click',upload);document.querySelector('#notice').onclick=()=>toast('새로운 알림이 없어요. 오늘도 나만의 속도로 학습하세요.');document.querySelector('#help').onclick=()=>showModal('전공온 이용 가이드','<div class="answer-box">1. 과목별 학습 또는 CBT 모의시험에서 문제를 풀어보세요.<br>2. 제출하면 채점 결과와 해설을 확인할 수 있어요.<br>3. 틀린 문제는 오답노트에 자동으로 모여요.<br>4. 전공자료는 자료실에 등록할 수 있어요.</div><p>강의자료를 바탕으로 문제가 등록되면 CBT를 시작할 수 있습니다. 기록과 텍스트 자료는 현재 브라우저에 저장되며, 파일 원본 업로드·문제 자동 생성·계정 동기화는 지원하지 않습니다.</p>');document.querySelectorAll('[data-material]').forEach(b=>b.onclick=()=>{let m=state.materials[b.dataset.material];showModal(esc(m.name),`<p>${esc(m.subject)}</p><div class="answer-box" style="white-space:pre-wrap">${esc(m.text||'이 자료는 파일 정보만 등록되어 있습니다. 원본 내용 보기는 텍스트(.txt) 자료를 등록해 주세요.')}</div>`)});document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{state.materials.splice(Number(b.dataset.delete),1);persist();render();toast('자료가 삭제되었습니다.')})}
function showModal(title,body){document.querySelector('#modal-root').innerHTML=`<div class="modal-overlay"><section class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="modal-head"><h2>${title}</h2><button id="close" aria-label="닫기" style="font-size:24px">×</button></div>${body}</section></div>`;document.querySelector('#close').onclick=closeModal}function closeModal(){if(quiz&&!quiz.done){showModal('학습을 종료할까요?','<p>제출하지 않은 답안은 저장되지 않습니다.</p><div class="modal-actions"><button class="btn" id="continue">계속 풀기</button><button class="btn primary" id="quit">학습 종료</button></div>');document.querySelector('#continue').onclick=drawQuiz;document.querySelector('#quit').onclick=()=>{clearInterval(timer);quiz=null;document.querySelector('#modal-root').innerHTML=''}}else document.querySelector('#modal-root').innerHTML=''}
function upload(){showModal('전공자료 등록',`<form id="upload-form"><p>자료를 한곳에 정리하고 학습을 준비해 보세요.</p><label>전공 과목</label><select class="field" id="subject-select">${subjectOrder.map(id=>`<option>${subjects[id].name}</option>`).join('')}<option>기타 전공</option></select><label>자료 파일 (.txt, .pdf)</label><input class="field" type="file" id="file" accept=".txt,.pdf" required><p>TXT는 내용을 저장하고, PDF는 파일 정보만 저장합니다.<br>문제 자동 생성 기능은 아직 제공되지 않습니다.</p><button class="btn primary" type="submit" style="width:100%">자료 등록하기</button></form>`);document.querySelector('#upload-form').onsubmit=async e=>{e.preventDefault();let file=document.querySelector('#file').files[0];if(!file)return;if(file.size>2*1024*1024)return toast('2MB 이하의 파일을 등록해 주세요.');let subject=document.querySelector('#subject-select').value;let text=file.name.toLowerCase().endsWith('.txt')?await file.text():'';state.materials.push({name:file.name,subject,text,date:new Date().toLocaleDateString('ko-KR')});try{persist()}catch{state.materials.pop();toast('브라우저 저장 공간이 부족합니다. 작은 자료를 선택해 주세요.');return}closeModal();page='materials';render();toast('전공자료를 등록했어요.') }}
function start(which) {
  const demo = which === 'demo';
  const ids = demo ? [0] : which === 'wrong' ? [...state.wrong] :
    activeQuestionIds.filter(id => which === 'all' || questions[id].s === Number(which));
  if (!ids.length) return toast('아직 등록된 문제가 없습니다.');
  const subject = demo ? '풀이 화면 체험' : which === 'all' ? '전체 과목 모의시험' :
    which === 'wrong' ? '오답 복습' : subjects[Number(which)].name;
  showModal(subject, `<p>풀이 방식을 선택하세요.</p>
    <div class="modal-actions">
      <button class="btn" id="exam-mode">시험 모드 · 제출 후 채점</button>
      <button class="btn primary" id="instant-mode">즉시 확인 · 선택 후 채점</button>
    </div>`);
  document.querySelector('#exam-mode').onclick = () => beginQuiz(false);
  document.querySelector('#instant-mode').onclick = () => beginQuiz(true);

  function beginQuiz(instant) {
    clearInterval(timer);
    quiz = { ids, demo, instant, at: 0, answers: {}, subject, done: false,
      deadline: Date.now() + Math.ceil(ids.length * 1.25) * 60000 };
    drawQuiz();
    if (!instant) {
      timer = setInterval(() => {
        const seconds = remainingTime();
        const clock = document.querySelector('#timer');
        if (clock) clock.textContent = formatTime(seconds);
        if (!seconds) finish();
      }, 250);
    }
  }
}

function remainingTime() {
  return Math.max(0, Math.ceil((quiz.deadline - Date.now()) / 1000));
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function quizQuestion(id) {
  return quiz.demo ? demoQuestion : questions[id];
}

function drawQuiz() {
  const id = quiz.ids[quiz.at];
  const question = quizQuestion(id);
  const answer = quiz.answers[id];
  const revealed = quiz.instant && answer !== undefined;
  const hasNext = quiz.at < quiz.ids.length - 1;
  const status = quiz.instant ? '즉시 확인 · 시간 제한 없음' :
    `남은 시간 <b id="timer">${formatTime(remainingTime())}</b>`;
  const keyHelp = quiz.instant
    ? '1–4 보기 선택 · ← → 문제 이동 · Enter 다음 문제 또는 학습 마치기'
    : '1–4 보기 선택 · ← → 문제 이동 · Enter 다음 문제 또는 제출';
  const feedback = revealed ? `<div class="answer-box ${answer === question.a ? 'feedback-correct' : 'feedback-incorrect'}" role="status">
    <b>${answer === question.a ? '정답입니다' : '오답입니다'} · ${question.a + 1}번 ${esc(question.o[question.a])}</b>
    <div>${esc(question.e)}</div></div>` : '';

  showModal(quiz.subject, `<div class="quiz-status"><span>${quiz.at + 1} / ${quiz.ids.length} 문제</span><span>${status}</span></div>
    ${quiz.demo ? '<p>화면 체험용 문항입니다. 결과는 학습 기록에 저장되지 않습니다.</p>' : ''}
    <div class="progress"><div style="width:${(quiz.at + 1) / quiz.ids.length * 100}%"></div></div>
    <details class="question-map"><summary>문제 번호로 이동</summary><div class="question-numbers">
      ${quiz.ids.map((questionId, index) => `<button class="btn ${quiz.at === index ? 'primary' : ''}" data-jump="${index}"
        aria-label="${index + 1}번, ${quiz.answers[questionId] === undefined ? '미응답' : '응답 완료'}"
        ${quiz.at === index ? 'aria-current="step"' : ''}>${index + 1}${quiz.answers[questionId] === undefined ? '' : ' ✓'}</button>`).join('')}
    </div></details>
    <div class="question">${esc(question.q)}</div>
    ${question.o.map((option, index) => {
      const marker = revealed && index === question.a ? 'correct' :
        revealed && index === answer ? 'incorrect' : answer === index ? 'selected' : '';
      return `<button class="option ${marker}" data-answer="${index}" aria-pressed="${answer === index}"
        ${revealed ? 'aria-disabled="true"' : ''}>${index + 1}. &nbsp; ${esc(option)}
        ${marker === 'correct' ? ' <b>정답</b>' : marker === 'incorrect' ? ' <b>내 답</b>' : ''}</button>`;
    }).join('')}
    ${feedback}
    <p class="quiz-key-help" id="quiz-keys">${keyHelp}</p>
    <div class="modal-actions"><button class="btn" id="prev" ${quiz.at === 0 ? 'disabled' : ''}>← 이전</button>
      <span class="muted" style="align-self:center">${Object.keys(quiz.answers).length}문제 응답</span>
      ${hasNext ? '<button class="btn primary" id="next">다음 문제 →</button>' :
        `<button class="btn primary" id="finish" ${quiz.instant && !Object.keys(quiz.answers).length ? 'disabled' : ''}>${quiz.instant ? '학습 마치기' : '답안 제출 ✓'}</button>`}
    </div>`);
  const dialog = document.querySelector('.modal');
  dialog.tabIndex = -1;
  dialog.setAttribute('aria-describedby', 'quiz-keys');
  dialog.focus({ preventScroll: true });

  dialog.querySelectorAll('[data-jump]').forEach(button => {
    button.onclick = () => { quiz.at = Number(button.dataset.jump); drawQuiz(); };
  });
  dialog.querySelectorAll('[data-answer]').forEach(button => {
    button.onclick = () => {
      if (revealed) return;
      quiz.answers[id] = Number(button.dataset.answer);
      drawQuiz();
      const target = document.querySelector(quiz.instant ? '.answer-box' : `[data-answer="${quiz.answers[id]}"]`);
      if (quiz.instant) target.tabIndex = -1;
      target.focus();
    };
  });
  dialog.querySelector('#prev').onclick = () => { quiz.at--; drawQuiz(); };
  dialog.querySelector('#next')?.addEventListener('click', () => { quiz.at++; drawQuiz(); });
  dialog.querySelector('#finish')?.addEventListener('click', confirmFinish);
  dialog.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    const key = event.key;
    const button = /^[1-4]$/.test(key) ? dialog.querySelector(`[data-answer="${Number(key) - 1}"]`) :
      key === 'ArrowLeft' ? dialog.querySelector('#prev') :
      key === 'ArrowRight' ? dialog.querySelector('#next') :
      key === 'Enter' && !event.target.closest('button, summary') ? dialog.querySelector('#next, #finish') : null;
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    event.preventDefault();
    if (!event.repeat) button.click();
  });
}

function confirmFinish() {
  const missing = quiz.ids.length - Object.keys(quiz.answers).length;
  if (!missing) return finish();
  showModal('미응답 문제 확인', `<p>아직 ${missing}문제에 답하지 않았어요. ${quiz.instant ? '응답한 문제만 학습 기록에 저장됩니다.' : '제출하면 미응답 문제는 오답으로 처리됩니다.'}</p>
    <div class="modal-actions"><button class="btn" id="back-quiz">계속 풀기</button>
    <button class="btn primary" id="submit-anyway">${quiz.instant ? '학습 마치기' : '제출하기'}</button></div>`);
  document.querySelector('#back-quiz').onclick = drawQuiz;
  document.querySelector('#submit-anyway').onclick = finish;
}

function finish() {
  if (!quiz || quiz.done) return;
  clearInterval(timer);
  quiz.done = true;
  const ids = quiz.instant ? quiz.ids.filter(id => quiz.answers[id] !== undefined) : quiz.ids;
  const correct = ids.filter(id => quiz.answers[id] === quizQuestion(id).a).length;
  if (!quiz.demo) {
    ids.forEach(id => {
      if (quiz.answers[id] === quizQuestion(id).a) state.wrong = state.wrong.filter(wrongId => wrongId !== id);
      else if (!state.wrong.includes(id)) state.wrong.push(id);
    });
    state.history.unshift({ subject: quiz.subject, count: ids.length, correct,
      answeredIds: Object.keys(quiz.answers).map(Number), date: new Date().toISOString() });
    persist();
    render();
  }
  showModal(quiz.demo ? '체험 결과' : '학습 결과', `<div class="result">
    <div><strong>${Math.round(correct / ids.length * 100)}</strong><span> 점</span></div>
    <p>${ids.length}문제 중 ${correct}문제 정답 · ${quiz.demo ? '체험 결과는 저장되지 않습니다.' : '틀린 문제는 오답노트에 저장했어요.'}</p>
    </div>${ids.map(id => {
      const question = quizQuestion(id);
      const answer = quiz.answers[id];
      return `<div class="answer-box"><b>${answer === question.a ? '✓' : '✕'} ${quiz.ids.indexOf(id) + 1}. ${esc(question.q)}</b>
        <br>내 답: ${answer === undefined ? '미응답' : esc(question.o[answer])}
        <br><b>정답: ${esc(question.o[question.a])}</b><br>${esc(question.e)}</div>`;
    }).join('')}
    <button class="btn primary" id="result-close" style="width:100%;margin-top:18px">닫기</button>`);
  document.querySelector('#result-close').onclick = () => { quiz = null; closeModal(); };
}

function toast(message){document.querySelector('.toast')?.remove();let el=document.createElement('div');el.className='toast';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),3500)}
render();
