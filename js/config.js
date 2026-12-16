// Settings for the pilot test. Change these, commit, and the live app picks them up.
export const CONFIG = {
  // Tester benefits can be claimed until this moment (Korea time).
  deadline: '2026-12-25T23:59:59+09:00',
  deadlineLabel: '12.25',

  // Invite codes handed to dog SNS channels. Any code in this list works,
  // and so does any code shaped like TAIL-NAME-1234 (letters, then 4 digits).
  codes: ['TAIL-SNS-0412'],
  codePattern: /^TAIL-[A-Z0-9]{2,12}-\d{4}$/,

  // Where survey answers go. Leave empty to let testers copy or share their answers instead.
  // Works with a Google Apps Script web app or any endpoint that accepts a JSON POST.
  surveyEndpoint: '',

  // Shown on the "답변 보내기" screen when there is no endpoint, e.g. an Instagram profile link.
  contactUrl: '',
  contactLabel: '테일포트 인스타그램 DM',

  hashtag: '#테일포트첫여권',
};
