export const QUIZ_POOL = [
  {
    id: 'q1',
    question: '수달은 주로 언제 나와서 활동할까요?',
    choices: ['① 쨍쨍한 낮', '② 깜깜한 밤', '③ 비 오는 날'],
    answerIndex: 1,
    explanation: '맞아요! 수달은 조용하고 깜깜한 밤을 좋아해요.'
  },
  {
    id: 'q2',
    question: '맑고 깨끗한 물에 사는 우리 강 토종 물고기는?',
    choices: ['① 버들치', '② 큰입배스', '③ 붉은귀거북'],
    answerIndex: 0,
    explanation: '정답! 버들치가 살면 물이 아주 깨끗하다는 뜻이에요.'
  },
  {
    id: 'q3',
    question: '우리 강에 원래 없던 큰입배스는 어떻게 해야 할까요?',
    choices: ['① 먹이를 많이 준다', '② 수거망으로 따로 옮긴다', '③ 더 많이 풀어 준다'],
    answerIndex: 1,
    explanation: '잘했어요! 토종 친구들을 지키려면 안전하게 따로 옮겨요.'
  },
  {
    id: 'q4',
    question: '강가에서 만난 토종 친구 버들치는 어떻게 대할까요?',
    choices: ['① 그물로 잡는다', '② 쓰레기를 줍고 보살핀다', '③ 돌을 던진다'],
    answerIndex: 1,
    explanation: '최고예요! 토종 친구는 살 곳을 깨끗하게 지켜 줘야 해요.'
  },
  {
    id: 'q5',
    question: '강가에서 멸종위기종 수달을 만났을 때 가장 좋은 행동은?',
    choices: ['① 가까이 달려간다', '② 큰 소리로 부른다', '③ 놀라지 않게 사진만 찍는다'],
    answerIndex: 2,
    explanation: '정확해요! 보호종은 멀리서 조용히 지켜봐 줘야 해요.'
  },
  {
    id: 'q6',
    question: '수달과 큰고니가 강으로 돌아오려면 무엇이 필요할까요?',
    choices: ['① 깨끗한 물과 살 곳', '② 높은 건물', '③ 시끄러운 자동차'],
    answerIndex: 0,
    explanation: '완벽해요! 살 곳이 깨끗해지면 반가운 친구들이 돌아와요.'
  }
];

export function pickRandomQuizzes(count = 3) {
  const arr = [...QUIZ_POOL];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}
