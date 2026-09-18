# 환상선택 / HWANSANG CHOICE

GitHub Pages에 바로 업로드할 수 있도록 정리한 정적 웹사이트입니다.

## 파일 구조

```text
hwansang-choice-github/
├─ index.html   # 메인 페이지 (CSS/JavaScript 포함)
├─ .nojekyll    # GitHub Pages의 Jekyll 처리 비활성화
└─ README.md    # 업로드 및 배포 가이드
```

현재 페이지는 CSS와 JavaScript가 `index.html` 안에 포함된 단일 HTML 구조이므로 별도의 `assets` 폴더 없이 배포할 수 있습니다.

## 가장 쉬운 GitHub Pages 배포 방법

1. GitHub에서 새 Repository를 만듭니다.
   - 예시 Repository 이름: `hwansang-choice`
   - GitHub Free에서 Pages를 쓰려면 Public 저장소로 만드는 방식이 가장 단순합니다.

2. Repository의 **Add file → Upload files**를 누릅니다.

3. 이 폴더 안의 아래 3개 파일을 Repository 최상위(root)에 그대로 업로드합니다.
   - `index.html`
   - `.nojekyll`
   - `README.md`

4. 하단의 **Commit changes**를 눌러 업로드를 확정합니다.

5. Repository 상단 **Settings → Pages**로 이동합니다.

6. **Build and deployment**에서 다음과 같이 설정합니다.
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/(root)`
   - **Save** 클릭

7. 잠시 후 같은 Pages 화면에 사이트 주소가 표시됩니다.
   - 일반적인 프로젝트 Pages 주소 형식: `https://사용자명.github.io/저장소명/`

## 이후 수정할 때

`index.html`만 수정해서 다시 업로드하면 됩니다.

GitHub 웹에서 직접 수정할 경우:

1. Repository에서 `index.html` 클릭
2. 우측 상단 연필 아이콘(Edit) 클릭
3. 코드 수정
4. **Commit changes**
5. Pages가 새 버전을 자동으로 다시 배포할 때까지 기다립니다.

로컬에서 수정한 파일을 올릴 경우 기존 `index.html`을 새 파일로 교체한 뒤 Commit하면 됩니다.

## 로컬 미리보기

단순 확인은 `index.html`을 브라우저에서 직접 열어도 됩니다.

로컬 서버 방식으로 확인하려면 폴더에서 다음 명령을 실행할 수 있습니다.

```bash
python -m http.server 8000
```

그다음 브라우저에서 `http://localhost:8000`으로 접속합니다.

## 1920 × 1080 전시 PC 사용 시

페이지는 반응형이지만 현재 작업본은 1920 × 1080 데스크톱 화면에서 타이포그래피와 콘텐츠 영역이 안정적으로 보이도록 조정되어 있습니다.

전시 PC에서는 브라우저 확대/축소를 **100%**로 두고 전체화면(F11)에서 확인하는 것을 권장합니다.

## 주의

- `index.html` 파일명은 바꾸지 않는 편이 좋습니다. GitHub Pages는 사이트 진입 파일로 `index.html`을 사용할 수 있습니다.
- `.nojekyll`은 내용이 없는 빈 파일이 정상입니다.
- 현재 사이트는 서버 기능(PHP/Python 백엔드 등)을 사용하지 않는 정적 페이지입니다.
- Repository에 민감한 자료가 있다면 Pages 공개 전에 제거하세요.

## 공식 문서

- GitHub Pages 사이트 생성: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Publishing source 설정: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
