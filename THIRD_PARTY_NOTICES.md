# 제3자 소프트웨어 고지

[상업 이용허락](LICENSE)은 이 프로젝트의 자체 저작물에 적용됩니다. 패키지, 외부 서비스, 명칭과 상표의 권리는 각 권리자에게 있습니다. 해당 패키지의 원래 라이선스와 필요한 고지를 유지하세요.

- [버전별 목록](third-party/packages.tsv)에는 원본 잠금 파일의 835개 패키지 버전과 라이선스 선언, npm 원본 주소, 직접 의존 여부를 담았습니다. 개발·테스트 도구와 플랫폼별 선택 패키지도 포함됩니다. `direct=yes`는 루트 또는 워크스페이스가 직접 참조한 버전입니다.
- [직접 의존성 고지 모음](third-party/direct-licenses.txt)은 설치 패키지의 LICENSE·NOTICE를 묶었습니다. 같은 원문은 한 번만 싣고 줄 끝 공백을 정리했습니다. Storybook 계열의 누락 원문은 [Storybook v11.0.7](https://github.com/storybookjs/storybook/blob/v11.0.7/LICENSE), `server-only`는 [React](https://github.com/facebook/react/blob/main/LICENSE)의 MIT 고지를 참고했습니다.
- 개발 전용 [eslint-plugin-only-warn 1.2.1](https://www.npmjs.com/package/eslint-plugin-only-warn/v/1.2.1)은 패키지에 별도 원문이 없고 [제작자 Bob Fanger의 배포 정보](https://github.com/bfanger/eslint-plugin-only-warn/blob/f229d46bf70908ef6ed2c3f68632933abb701484/package.json)에 MIT로 표시됩니다. 이 도구의 코드는 납품 ZIP에 포함되지 않습니다.
- 저장소의 앱 아이콘은 이 프로젝트에서 직접 작성한 SVG입니다. 외부 로그인·메일·호스팅 계정, 폰트 파일, 제3자 로고와 서비스 이용권을 제공하지 않습니다. GitHub Actions와 CI의 PostgreSQL 이미지는 각 워크플로에 표시된 공급처에서 실행 시 가져옵니다.

이 목록은 **소스 납품 시점** 기준입니다. `node_modules`, 플랫폼별 바이너리와 빌드 결과는 동봉하지 않습니다. 구매자가 앱을 빌드·수정·배포하면 실제로 포함하는 코드와 자산이 달라집니다. 제공 형태에 따라 [MIT](https://opensource.org/license/mit)·[Apache](https://www.apache.org/licenses/LICENSE-2.0) 고지와 [MPL](https://www.mozilla.org/en-US/MPL/2.0/FAQ/)·[LGPL](https://www.gnu.org/licenses/lgpl-3.0.html) 등 각 조건을 다시 확인하세요. 원본 고지 모음은 변경하지 말고 새 의존성과 배포물의 고지는 별도로 관리합니다.
