import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import calendar, { CalendarEvent } from '../../api/modules/calendar';

/**
 * 캘린더 일정 목록 조회
 */
export function useCalendarEvents() {
  return useQuery(calendar.getEvents());
}

/**
 * 캘린더 일정 생성
 */
export function useCreateCalendarEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    ...calendar.createEvent(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    },
  });
}

/**
 * 캘린더 일정 수정
 */
export function useUpdateCalendarEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    ...calendar.updateEvent(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    },
  });
}

/**
 * 캘린더 일정 삭제
 */
export function useDeleteCalendarEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    ...calendar.deleteEvent(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    },
  });
}

/**
 * 여러 일정 일괄 생성 (회의록에서 추출된 일정들)
 */
export function useCreateMultipleCalendarEvents() {
  const queryClient = useQueryClient();
  
  return useMutation({
    ...calendar.createMultipleEvents(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    },
  });
}
