# 삽화 제작 진행 현황

| 단계 | 단어 | 필수 문장 | 단원 표지 | 대화 |
|---|---:|---:|---:|---:|
| Level 1 | 69/69 | 60/60 | 11/11 | 11/11 |
| Level 2 | 67/67 | 55/55 | 9/9 | 9/9 |
| Level 3 | 87/87 | 70/70 | 11/11 | 11/11 |
| Level 4 | 1/167 | 0/85 | 0/13 | 0/13 |
| Level 5 | 0/79 | 0/75 | 0/12 | 0/12 |
| Level 6 | 0/71 | 0/80 | 0/12 | 0/12 |
| Level 7 | 0/66 | 0/75 | 0/11 | 0/11 |

내장 이미지 생성으로 단어 69개와 문장 60개를 제작했다. Level 1 단원 표지 11개와 역할 대화 삽화 11개를 추가 제작했다. 각 시트의 장면을 검수하고 개별 WebP로 등록했다. 단어 69개에는 새로운 스타일로 교체한 기존 Level 1 삽화 4개가 포함된다. Level 2와 Level 4의 기존 삽화를 각각 1개씩 유지했다. 미제작 항목과 콘텐츠 ID는 `public/media-manifest.json`에서 확인할 수 있다.

Level 2의 단어 66개, 문장 55개, 단원 표지 9개, 대화 9개를 제작했다. 기존 Level 2 단어 삽화 1개를 포함해 두 단계의 모든 삽화가 등록되었다.

Level 3 단어 87개, 필수 문장 70개, 단원 표지 11개, 역할 대화 11개를 완성했다. 다음 배치는 Level 4의 미제작 단어 166개다.

배치의 셀 순서는 `batches/level-1.json`, `batches/level-2.json`, `batches/level-3.json`에 기록한다. `null`은 버리는 셀이다. 시트의 순서와 의미를 먼저 확인한 다음 `python scripts/split-illustrations.py 배치ID 원본경로`를 실행한다. 원본 경로를 생략하면 `illustration-workspace/incoming/배치ID.png`를 사용한다. 이어서 `python scripts/build-content.py`와 `npm run validate`를 실행해 등록과 검사를 갱신한다.
