# 모바일 청첩장

빌드 도구 없이 동작하는 정적 사이트입니다. GitHub Pages에 그대로 배포할 수 있습니다.

## 구성

```
index.html              청첩장 본문 (확정한 클래식 시안)
drafts.html             시안 비교 페이지 (휴대폰 목업)
themes/classic/         시안 1. 클래식 아이보리 (style.css 사용, 예전 주소는 첫 화면으로 이동)
themes/modern/          시안 2. 모던 미니멀
themes/garden/          시안 3. 보태니컬 가든
themes/film/            시안 4. 필름 무드
themes/crayon/          시안 5. 크레파스
assets/js/config.js     이름·일시·장소·안내사항·계좌 등 모든 내용 (이 파일만 수정)
assets/js/app.js        달력, 카운트다운, 갤러리, 지도 앱 연결, 안내사항 탭·약도, 방명록, 복사·공유
backend/apps-script.gs  방명록 저장용 Google Apps Script
assets/css/base.css     공통 구조 스타일
assets/img/photos/      사진 (cover + 01~26, 모든 시안 공통)
```

## 로컬에서 보기

```bash
cd wedding-invitation
python3 -m http.server 8000
# http://localhost:8000 접속. 휴대폰은 같은 와이파이에서 http://<내 PC IP>:8000
```

## 내용 바꾸기

1. `assets/js/config.js`의 이름, 혼주, 일시, 장소, 좌표, 교통 안내, 계좌번호를 수정합니다.
2. 장소 좌표(`lat`, `lng`)는 카카오맵에서 장소를 검색한 뒤 공유 링크나 좌표 확인 기능으로 확인합니다. 지도 앱 길찾기 목적지가 이 좌표로 설정됩니다.
3. 안내사항(`info`)의 식사·주차장·셔틀 문구와 제2주차장 좌표, 약도에 표시할 도로명(`sketch`)을 수정합니다. 약도는 교차로 기준 배치도라 실제 위치 관계가 다르면 `app.js`의 `buildSketch` 좌표를 조정합니다.
4. 사진은 `assets/img/photos/`에 넣고 `photos` 값의 파일명을 바꿉니다. 갤러리는 9장씩 보여 주고 나머지는 '사진 더보기'로 펼칩니다. 웹용으로 가로 1200px 내외, jpg/webp로 줄여서 올리는 것을 권장합니다.
5. 각 시안 `index.html`의 `<meta property="og:...">` 문구를 config 내용과 맞춥니다. 카카오톡 미리보기 이미지는 `og:image`에 **절대 주소의 jpg/png**(예: `https://<아이디>.github.io/wedding-invitation/assets/img/og.jpg`, 1200×630)를 지정해야 표시됩니다.

## 지도 앱 연결 방식

| 앱 | Android | iOS | PC |
| --- | --- | --- | --- |
| 카카오맵 | `intent://` 로 앱 길찾기, 미설치 시 카카오맵 웹 | `kakaomap://route` 호출, 1.5초 내 전환 없으면 카카오맵 웹 | 카카오맵 웹 새 창 |
| 티맵 | `intent://` 로 앱 길안내, 미설치 시 플레이스토어 | `tmap://route` 호출, 미설치 시 앱스토어 | 안내 메시지 |
| 네이버 지도 | `intent://` 로 앱 길찾기, 미설치 시 네이버 지도 웹 | `nmap://route/car` 호출, 미설치 시 네이버 지도 웹 | 네이버 지도 웹 새 창 |

- iOS Safari는 앱이 없을 때 "주소가 유효하지 않습니다" 알림이 잠깐 뜬 뒤 대체 주소로 이동합니다. iOS 동작 특성상 피할 수 없습니다.
- 배포 후 카카오톡 인앱 브라우저, 기본 브라우저에서 세 앱 모두 실제 기기로 한 번씩 확인해 주세요.

### 지도 화면 (선택)

기본은 API 키가 필요 없는 안내용 지도 그림입니다. 실제 카카오 지도를 넣으려면:

1. [Kakao Developers](https://developers.kakao.com)에서 애플리케이션을 만들고 **JavaScript 키**를 발급합니다.
2. 플랫폼 > Web 에 배포 도메인(`https://<아이디>.github.io`)과 `http://localhost:8000`만 등록합니다. 도메인 제한이 있어야 키를 다른 곳에서 쓸 수 없습니다.
3. `config.js`의 `kakaoMapKey`에 넣습니다. JavaScript 키는 브라우저에 노출되는 공개용 키이지만, REST API 키나 Admin 키는 절대 넣지 마세요.

## 방명록 연결

GitHub Pages는 정적 호스팅이라 입력 내용을 저장할 곳이 따로 필요합니다. 본인 Google 계정의 스프레드시트에 저장하는 방식입니다. 연결 전(`api.endpoint`가 빈 값)에는 미리보기 모드로 동작하며 아무것도 저장되지 않습니다.

1. 본인 Google 계정으로 새 스프레드시트를 만듭니다.
2. 확장 프로그램 > Apps Script 를 열고 `backend/apps-script.gs` 내용을 붙여넣은 뒤 저장합니다.
3. 배포 > 새 배포 > 유형 '웹 앱' / 실행 계정 '나' / 액세스 권한 '모든 사용자' 로 배포하고 권한을 승인합니다.
4. 발급된 웹 앱 URL(`https://script.google.com/macros/s/.../exec`)을 `config.js`의 `api.endpoint`에 넣습니다.
5. 코드를 고친 뒤에는 배포 관리 > 수정 > 새 버전으로 다시 배포해야 반영됩니다.

- 방명록(`Guestbook` 시트)은 청첩장에 공개됩니다. 부적절한 글은 `hidden` 열에 `Y`를 입력하면 숨겨집니다.
- 스팸 방지용 숨김 칸, 길이 제한, 수식 주입 방지를 서버에서 처리합니다. 웹 앱 URL 자체는 비밀 값이 아니지만 스프레드시트 공유 권한은 본인만 갖도록 유지하세요.

## GitHub Pages 배포

```bash
git add .
git commit -m "모바일 청첩장 초기 구성"
gh repo create wedding-invitation --public --source=. --push
# 또는 GitHub에서 저장소를 만든 뒤
# git remote add origin https://github.com/<아이디>/wedding-invitation.git && git push -u origin main
```

저장소 Settings > Pages > Branch: `main` / `(root)` 로 설정하면 `https://<아이디>.github.io/wedding-invitation/themes/<시안>/` 으로 접속됩니다. 시안을 하나로 정하면 해당 폴더 내용을 루트로 옮기거나 루트 `index.html`을 그 시안으로 바꾸면 됩니다.

## 공개 저장소 주의

- GitHub Pages 무료 플랜은 **공개 저장소**가 필요합니다. 이름, 혼주 성함, 계좌번호, 연락처가 저장소와 커밋 기록에 그대로 공개됩니다.
- 청첩장 링크 자체가 공개 정보이긴 하지만, 실제 정보는 꼭 필요한 항목만 넣고, 예식 후에는 저장소를 비공개로 돌리거나 삭제하는 것을 권장합니다.
- 고해상도 원본 사진은 `originals/` 같은 무시 폴더에 두고, 웹용으로 줄인 사진만 커밋하세요.
