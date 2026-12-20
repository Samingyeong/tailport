// v1 labels are needed when someone shares an answer saved before this update.
const legacy = [
  ['ease', '여권을 만드는 과정은 얼마나 쉬웠나요?'],
  ['best', '가장 마음에 든 건 뭐였나요?'],
  ['stuck', '헷갈리거나 막힌 곳이 있었나요?'],
  ['goods', '실물 여권이 나오면 받아 보고 싶나요?'],
  ['recommend', '친구에게 테일포트를 추천할 마음이 있나요?'],
].map(([id, q]) => ({ id, q }));

export const SURVEY_VERSION = 2;
const NONE = '어려운 단계가 없었어요';
const difficulty = ['매우 어려웠어요', '어려웠어요', '보통이었어요', '쉬웠어요', '매우 쉬웠어요'];
const causes = {
  '기본 정보 입력': ['생일이나 품종을 정확히 몰랐어요', '입력 방법을 이해하기 어려웠어요', '필수 항목을 구분하기 어려웠어요'],
  '여권 사진 등록': ['사진을 선택하거나 찍기 어려웠어요', '선택한 사진이 열리지 않았어요', '사진이 원하는 대로 잘리지 않았어요', '사진 처리가 오래 걸렸어요'],
  '별명·직업·특기 입력': ['무엇을 적을지 떠오르지 않았어요', '원하는 선택지가 없었어요', '직접 쓰는 방법을 찾기 어려웠어요'],
  '돌봄 정보 입력': ['정확한 식사량이나 약 정보를 몰랐어요', '항목이 너무 많았어요', '누구에게 공개되는지 걱정됐어요'],
  '여권 발급 및 확인': ['발급 버튼을 찾기 어려웠어요', '완성된 여권이 보이지 않았어요', '정보를 수정하는 방법을 찾기 어려웠어요'],
};

export function questions(a) {
  const smooth = a.stage === NONE;
  const followUp = smooth
    ? { id: 'helpful', type: 'one', q: '진행할 때 가장 도움이 된 것이 있었나요?',
        opts: ['단계별 안내', '입력 예시와 추천 항목', '사진 미리보기', '모르는 항목을 건너뛰는 기능', '특별히 없었어요', '기타'] }
    : { id: 'barrier', type: 'one', q: '이 단계에서 가장 어려웠던 점은 무엇인가요?',
        context: a.stage, opts: [...(causes[a.stage] || []), '화면이나 버튼이 작동하지 않았어요', '기타'] };
  return [
    { id: 'ease', type: 'scale', q: '여권 만들기의 난이도는 어떻게 느껴졌나요?',
      context: '기본 정보 입력부터 여권 발급까지 떠올려 주세요.', labels: difficulty },
    { id: 'reason', type: 'text', q: '이 점수를 선택한 이유는 무엇인가요?',
      context: a.ease && `${a.ease}점 · ${difficulty[a.ease - 1]}`, ph: '기억에 남는 순간이나 그렇게 느낀 이유를 적어 주세요.' },
    { id: 'stage', type: 'one', q: '여권을 만들 때 가장 어려웠던 단계가 있었나요?',
      opts: [NONE, ...Object.keys(causes)] },
    followUp,
    { id: 'design', type: 'scale', q: '완성된 여권 디자인에 대한 만족도는 어떤가요?',
      labels: ['매우 불만족', '불만족', '보통', '만족', '매우 만족'], extra: true },
  ];
}

export function answerLines(survey) {
  const a = survey.answers, old = !survey.version || survey.version === 1;
  const lines = (old ? legacy : questions(a)).map((q, i) => {
    const answer = a[q.id];
    const label = q.labels?.[answer - 1];
    return `${i + 1}. ${q.q}\n→ ${label ? answer + '점 · ' + label : answer || '-'}`;
  });
  if (a.other) lines.splice(4, 0, '기타 의견\n→ ' + a.other);
  if (a.comment) lines.push((old ? '하고 싶은 말' : '바꾸고 싶은 점') + '\n→ ' + a.comment);
  return lines;
}
