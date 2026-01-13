/**
 * 화자 번호에 대응하는 색상 코드를 반환합니다.
 *
 * Args:
 *   speakerNumber: 화자 식별 번호 (1, 2, 3 등).
 *
 * Returns:
 *   해당 화자의 HEX 색상 코드 문자열. 매칭되는 화자가 없으면 기본 색상(#868E96)을 반환합니다.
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
