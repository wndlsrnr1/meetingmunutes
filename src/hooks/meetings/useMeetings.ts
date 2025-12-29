import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import $axios from '../../api/controller';

/**
 * 회의 목록 조회
 */
export function useMeetings() {
  return useQuery($axios.meetings.getMeetings());
}

/**
 * 단일 회의 조회
 */
export function useMeeting(id: string | undefined) {
  return useQuery({
    ...$axios.meetings.getMeeting(id!),
    enabled: !!id,
  });
}

/**
 * 회의 시작
 */
export function useStartMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.startMeeting(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}

/**
 * 회의 종료
 */
export function useStopMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.stopMeeting(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}

/**
 * 트랜스크립트 추가
 */
export function useAddTranscript() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.addTranscript(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}

/**
 * 회의 요약 생성
 */
export function useGenerateSummary() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.generateSummary(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
    },
  });
}

/**
 * 회의 삭제
 */
export function useDeleteMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.deleteMeeting(),
    onSuccess: (_, deletedMeetingId) => {
      // 캐시에서 직접 해당 회의록 제거
      queryClient.setQueryData<any[]>(['meetings'], (oldData) => {
        if (!oldData) return oldData;
        return oldData.filter((meeting) => meeting.id !== deletedMeetingId);
      });
    },
  });
}

/**
 * 회의록 생성
 */
export function useCreateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.createMeeting(),
    onSuccess: (newMeeting) => {
      // 캐시에 새 회의록 추가
      queryClient.setQueryData<any[]>(['meetings'], (oldData) => {
        if (!oldData) return [newMeeting];
        return [newMeeting, ...oldData];
      });
    },
  });
}

/**
 * AI를 사용한 회의록 자동 생성
 */
export function useGenerateMeetingWithAI() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.meetings.generateMeetingWithAI(),
    onSuccess: (newMeeting) => {
      // 캐시에 새 회의록 추가
      queryClient.setQueryData<any[]>(['meetings'], (oldData) => {
        if (!oldData) return [newMeeting];
        return [newMeeting, ...oldData];
      });
    },
  });
}