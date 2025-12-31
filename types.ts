
export interface Message {
  role: 'user' | 'model';
  content: string;
}

export interface ChatState {
  isOpen: boolean;
  messages: Message[];
  isLoading: boolean;
}
