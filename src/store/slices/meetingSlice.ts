import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Speaker {
  id: string;
  name: string;
  color: string;
}

export interface TranscriptSegment {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: 'ongoing' | 'completed' | 'processing';
  participants: string[];
  transcript: TranscriptSegment[];
  summary?: string;
  schedules?: any[];
}

interface MeetingState {
  currentMeeting: Meeting | null;
  isRecording: boolean;
  meetings: Meeting[];
  speakers: Speaker[];
}

const initialState: MeetingState = {
  currentMeeting: null,
  isRecording: false,
  meetings: [],
  speakers: [],
};

const meetingSlice = createSlice({
  name: 'meeting',
  initialState,
  reducers: {
    startMeeting: (state, action: PayloadAction<Meeting>) => {
      state.currentMeeting = action.payload;
      state.isRecording = true;
    },
    stopMeeting: (state) => {
      if (state.currentMeeting) {
        state.currentMeeting.status = 'processing';
        state.meetings.push(state.currentMeeting);
      }
      state.isRecording = false;
    },
    updateTranscript: (state, action: PayloadAction<TranscriptSegment>) => {
      if (state.currentMeeting) {
        state.currentMeeting.transcript.push(action.payload);
      }
    },
    setSpeakers: (state, action: PayloadAction<Speaker[]>) => {
      state.speakers = action.payload;
    },
    addSpeaker: (state, action: PayloadAction<Speaker>) => {
      state.speakers.push(action.payload);
    },
    setMeetings: (state, action: PayloadAction<Meeting[]>) => {
      state.meetings = action.payload;
    },
  },
});

export const { 
  startMeeting, 
  stopMeeting, 
  updateTranscript, 
  setSpeakers, 
  addSpeaker,
  setMeetings 
} = meetingSlice.actions;

export default meetingSlice.reducer;
