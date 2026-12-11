import React from 'react';
import {X} from 'lucide-react';
import Modal from './Modal';

export default function StudyGuide({open, onDismiss}) {
  return (
    <Modal open={open} onDismiss={onDismiss} label="학습방법" className="settings-dialog study-guide">
      <div className="settings-dialog-header">
        <h2>학습방법</h2>
        <button className="quiet" onClick={onDismiss} aria-label="학습방법 닫기" autoFocus>
          <X size={22}/>
        </button>
      </div>
      <div className="settings-dialog-body">
        <p>처음이라면 ‘상황별 학습’에서 Level 1의 첫 단원을 열어 보세요. 하루에 한두 활동씩 해도 좋아요.</p>
        <ol className="study-guide-steps">
          <li>
            <h3>상황 듣기 → 단어 만나기 → 문장 듣기</h3>
            <p>그림을 보고 어떤 상황인지 이야기한 뒤 영어를 들어요. 영어 글자나 옆의 스피커를 눌러 다시 듣고, 익숙해지면 함께 따라 말해 보세요.</p>
          </li>
          <li>
            <h3>기억해 말하기</h3>
            <p>그림과 뜻을 보고 영어를 먼저 떠올려요. 마이크로 말한 뒤 재생해서 들어보고, ‘예시 답 보기’에서 표현을 확인해요.</p>
          </li>
          <li>
            <h3>문장 놀이터 → 역할 대화</h3>
            <p>배운 문장의 단어를 바꿔 새 문장을 만들어요. 역할 대화에서는 먼저 대화 전체를 듣고, 역할을 골라 내 차례에 직접 말해요.</p>
          </li>
          <li>
            <h3>암기 테스트 → 응용 테스트</h3>
            <p>암기 테스트에서 이번 단원 또는 현재 레벨까지의 누적 범위를 골라 풀어요. 응용 테스트에서는 배운 표현을 다른 상황에 써 봐요.</p>
          </li>
          <li>
            <h3>복습 약속</h3>
            <p>다음에 앱을 열면 ‘나의 정원’에서 ‘오늘의 복습’을 확인해요. 틀렸던 단어와 문장은 ‘성장 기록’의 ‘오답 모아보기’에서 다시 연습할 수 있어요.</p>
          </li>
        </ol>
        <p className="study-guide-tip">아이와 함께라면 간식 시간이나 외출 준비처럼 실제 상황에서 배운 표현을 한 번 써 보세요.</p>
      </div>
    </Modal>
  );
}
