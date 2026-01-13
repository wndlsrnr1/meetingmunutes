/**
 * 화자 번호에 따른 색상 반환
 */
export function getSpeakerColor(speakerNumber: number): string {
  switch (speakerNumber) {
    case 1:
      return "#0088FF";
    case 2:
      return "#FF5F57";
    case 3:
      return "#FFD43B";
    default:
      return "#868E96";
  }
}
