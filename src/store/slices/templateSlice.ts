import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Template {
  id: string;
  name: string;
  description: string;
  department?: string;
  sections: string[];
  isDefault: boolean;
  createdAt: string;
}

interface TemplateState {
  templates: Template[];
  currentTemplate: Template | null;
}

const initialState: TemplateState = {
  templates: [],
  currentTemplate: null,
};

const templateSlice = createSlice({
  name: 'template',
  initialState,
  reducers: {
    setTemplates: (state, action: PayloadAction<Template[]>) => {
      state.templates = action.payload;
    },
    setCurrentTemplate: (state, action: PayloadAction<Template>) => {
      state.currentTemplate = action.payload;
    },
    addTemplate: (state, action: PayloadAction<Template>) => {
      state.templates.push(action.payload);
    },
    updateTemplate: (state, action: PayloadAction<Template>) => {
      const index = state.templates.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.templates[index] = action.payload;
      }
    },
    deleteTemplate: (state, action: PayloadAction<string>) => {
      state.templates = state.templates.filter(t => t.id !== action.payload);
    },
  },
});

export const { 
  setTemplates, 
  setCurrentTemplate, 
  addTemplate, 
  updateTemplate, 
  deleteTemplate 
} = templateSlice.actions;

export default templateSlice.reducer;