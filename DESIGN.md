---
version: alpha
name: "작업 노트"
description: "작업 과정을 공유하는 한국어 커뮤니티와 운영 화면"
colors:
  primary: "#06685b"
  foreground: "#142c43"
  surface: "#ffffff"
  muted-foreground: "#4b6472"
  accent: "#e3f4ed"
  border: "#d8e2e4"
  destructive: "#b32635"
typography:
  sans:
    fontFamily: 'system-ui, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
  mono:
    fontFamily: "ui-monospace, monospace"
rounded:
  md: "0.5rem"
  lg: "0.75rem"
  xl: "1rem"
spacing:
  page-max: "72rem"
  section-gap: "2.5rem"
components:
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
  separator:
    backgroundColor: "{colors.border}"
  destructive-button:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.surface}"
  table-header:
    textColor: "{colors.muted-foreground}"
  hero:
    backgroundColor: "{colors.accent}"
---

# 작업 노트

## Overview

작업 중인 공책을 펼쳐 보는 느낌을 Web 첫 화면의 [삽화](apps/web/src/views/home/home-view/ui/notebook.tsx)에 담습니다. 글을 읽고 쓰는 화면은 본문에, 관리자는 숫자와 상태에 시선이 먼저 닿게 합니다.

## Colors

[Web](packages/design-system/src/web/styles.css)과 [Admin](packages/design-system/src/admin/styles.css)의 `--ds-color-*`가 실제 색상을 결정합니다. 위 표는 양쪽 밝은 테마에서 공유하는 값입니다. 청록은 동작과 선택, 짙은 남색은 본문, 붉은색은 오류와 삭제에 사용합니다. 상태에는 텍스트를 함께 씁니다.

## Typography

[공통 토큰](packages/design-system/src/styles/tokens.css)의 시스템 글꼴을 사용합니다. 제목은 어절 단위로 줄을 바꾸고 긴 입력과 식별자는 영역 안에서 줄바꿈합니다. 집계와 날짜에는 고정 폭 숫자를 사용합니다.

## Layout

Web은 최대 72rem, 글 작성은 48rem에 맞춥니다. Admin은 큰 화면에서 왼쪽 메뉴를 사용하고 좁은 화면에서는 상단에 같은 메뉴를 표시합니다.

## Elevation & Depth

경계선으로 글과 집계를 나눕니다. 고정 헤더는 반투명 배경, 대화상자는 오버레이로 구분합니다.

## Shapes

Web의 둥근 버튼과 Admin의 작은 모서리를 유지합니다. 삽화의 색과 기울기는 홈에만 적용합니다.

## Components

[공개 컴포넌트](docs/11_디자인_시스템.md)와 [동작 기준](UX-CONTRACT.md)을 따릅니다. 키보드 초점, 선택, 제출 중, 오류 상태가 서로 구분되도록 합니다.

## Do's and Don'ts

실제 데이터의 수와 수정 시각을 사용합니다. 조회 실패를 빈 화면이나 0건으로 표시하지 않습니다.
