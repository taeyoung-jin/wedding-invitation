/*
 * 청첩장 내용은 이 파일 하나만 고치면 모든 시안에 반영됩니다.
 * 예식장, 교통, 식사 정보 출처: www.pagewedding.com (2026-12 확인)
 */
window.WEDDING = {
  groom: {
    name: '진태영', firstName: '태영', enName: 'Taeyoung',
    father: '진성용', mother: '이정인', relation: '아들'
  },
  bride: {
    name: '곽성은', firstName: '성은', enName: 'Seongeun',
    father: '곽경갑', mother: '이희정', relation: '딸'
  },

  // 한국 시간 기준
  date: { year: 2027, month: 3, day: 13, hour: 12, minute: 30 },

  venue: {
    name: '페이지웨딩&파티',
    hall: '6층 클래식홀',
    address: '경기도 용인시 처인구 백옥대로 1238',
    tel: '031-338-9611',
    // 지도 앱 길찾기 목적지 좌표 (카카오맵 등록 위치)
    lat: 37.24532,
    lng: 127.21327
  },

  greeting: [
    ['서로 다른 길을 걸어온 두 사람이', '이제 같은 길을 함께 걸어가려 합니다.'],
    ['저희의 새로운 시작을 축복해 주시면', '더없는 기쁨으로 간직하겠습니다.']
  ],

  transport: [
    { label: '지하철', lines: ['용인 경전철(에버라인) 고진역에서 도보 2분'] },
    { label: '버스', lines: ['고진역입구 정류장 하차 (정류소번호 29454)', '7, 9, 9-1, 9-2, 20, 66, 66-4, 70, 71, 71-1, 71-2, 85, 89, 90, 5-3, 5002A, 5002B, 5700A, 5700B'] },
    { label: '자가용', lines: ['용인IC에서 직진, 고가도로를 지나 약 3분 거리 왼쪽', '좌회전 신호에서 유턴하시면 바로 예식장 입구입니다.', '제2주차장과 셔틀버스는 아래 주차 안내를 확인해 주세요.'] }
  ],

  // 안내사항 (식사 / 교통). null 인 항목은 표시하지 않으며, 하나만 남으면 탭 없이 내용만 보입니다.
  info: {
    meal: null,
    traffic: {
      // **별표 두 개**로 감싼 부분은 굵게 표시됩니다.
      intro: '**예식장 주차장**과 **제2주차장**을 이용하실 수 있으며, 제2주차장에서 예식장까지 **셔틀버스**를 운행합니다.',
      parkings: [
        {
          id: 'p1', name: '제1주차장', place: '예식장 건물 주차장',
          address: '경기도 용인시 처인구 백옥대로 1238', lat: 37.24532, lng: 127.21327,
          notes: ['2시간 무료', '만차 시 제2주차장을 이용해 주세요.']
        },
        {
          id: 'p2', name: '제2주차장', place: '구 e삼성자동차학원',
          address: '경기도 용인시 처인구 경안천로 152-3', lat: 37.24577, lng: 127.21537,
          notes: ['무료 주차', '내비게이션에 제2주차장 주소를 입력해 주세요.']
        }
      ],
      // 제2주차장 카드에 함께 표시
      shuttle: {
        lines: ['셔틀버스는 수시로 운행합니다.', '제2주차장 입구의 셔틀버스 타는 곳에서 탑승해 주세요.', '걸어서는 약 5~7분 거리입니다.']
      }
    }
  },

  // 방명록 저장 주소 (backend/apps-script.gs 를 배포한 웹 앱 URL)
  // 비워 두면 미리보기 모드로 동작하며 입력 내용은 저장되지 않습니다.
  api: { endpoint: 'https://script.google.com/macros/s/AKfycbwwAWN4fDnD1AB-WBNjvgvB-wUuOMMKJfqrLsNdhbU_4fAPhUUChmKE-npViM__l0h2qQ/exec' },

  accounts: {
    groom: [
      { role: '신랑', name: '진태영', bank: '국민은행', number: '279801-04-323173' },
      { role: '아버지', name: '진성용', bank: '우리은행', number: '1002-735-946563' },
      { role: '어머니', name: '이정인', bank: '신한은행', number: '683-02-011722' }
    ],
    bride: [
      { role: '신부', name: '곽성은', bank: '토스뱅크', number: '1000-0689-7789' },
      { role: '아버지', name: '곽경갑', bank: '하나은행', number: '433-910239-42307' },
      { role: '어머니', name: '이희정', bank: '토스뱅크', number: '1000-3744-2511' }
    ]
  },

  // assets/img/photos/ 폴더 기준 파일명 (모든 시안 공통, 웹용으로 줄이고 촬영 정보를 지운 사진)
  photos: {
    cover: 'cover.webp',
    gallery: ['01.webp', '02.webp', '04.webp', '05.webp', '06.webp', '07.webp', '08.webp',
      '09.webp', '10.webp', '11.webp', '12.webp', '14.webp', '15.webp', '16.webp',
      '17.webp', '18.webp', '19.webp', '20.webp', '21.webp', '22.webp', '23.webp', '24.webp',
      '26.webp', 'cover.webp']
  },

  share: {
    title: '진태영 ♥ 곽성은 결혼합니다',
    text: '2027년 3월 13일 토요일 오후 12시 30분, 페이지웨딩&파티 6층 클래식홀'
  },

  // 선택: 카카오 지도 JavaScript 키 (도메인 제한 설정 필수). 비워 두면 안내용 지도 그림이 표시됩니다.
  kakaoMapKey: ''
};
