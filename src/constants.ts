export const MISSIONS = [
  { id: 0, name: "📚 책상 정리", points: 10, color: "#FF595E" },
  { id: 1, name: "🔤 영단어 5개", points: 20, color: "#FFCA3A" },
  { id: 2, name: "💪 팔굽혀펴기 10회", points: 15, color: "#8AC926" },
  { id: 3, name: "📅 시간표 쓰기", points: 25, color: "#1982C4" },
  { id: 4, name: "💧 물 한 잔 마시기", points: 5, color: "#6A4C93" },
  { id: 5, name: "📐 수학 3문제", points: 30, color: "#4267B2" },
  { id: 6, name: "✍️ 감사 일기 한 줄", points: 15, color: "#E58E26" },
  { id: 7, name: "🔥 담임쌤 깜짝 미션", points: 50, color: "#334155" }
] as const;

export type Mission = typeof MISSIONS[number];
