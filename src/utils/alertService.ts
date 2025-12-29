/**
 * Promise 기반 Alert/Confirm 서비스
 * 커스텀 모달을 표시합니다.
 */

type AlertHandler = (message: string) => Promise<void>;
type ConfirmHandler = (message: string) => Promise<boolean>;

export interface AlertOptions {
  type: "alert" | "confirm";
  message: string;
  title?: string;
}

type AlertOptionsHandler = (options: AlertOptions) => Promise<boolean | void>;

let alertHandler: AlertHandler | null = null;
let confirmHandler: ConfirmHandler | null = null;
let alertOptionsHandler: AlertOptionsHandler | null = null;

/**
 * ModalProvider에서 호출하여 핸들러를 등록
 */
export function registerAlertHandlers(
  alert: AlertHandler,
  confirm: ConfirmHandler
): void {
  alertHandler = alert;
  confirmHandler = confirm;
}

/**
 * AlertProvider에서 호출하여 옵션 기반 핸들러를 등록
 */
export function registerAlertHandler(
  handler: AlertOptionsHandler | null
): void {
  alertOptionsHandler = handler;
}

/**
 * Alert 모달 표시 (확인 버튼만)
 * @param message - 표시할 메시지
 * @returns Promise<void>
 */
export function alert(message: string): Promise<void> {
  if (!alertHandler) {
    window.alert(message);
    return Promise.resolve();
  }
  return alertHandler(message);
}

/**
 * Confirm 모달 표시 (확인/취소 버튼)
 * @param message - 표시할 메시지
 * @returns Promise<boolean> 확인: true, 취소: false
 */
export function confirm(message: string): Promise<boolean> {
  if (!confirmHandler) {
    return Promise.resolve(window.confirm(message));
  }
  return confirmHandler(message);
}
