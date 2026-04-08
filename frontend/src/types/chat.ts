export interface Chat {
  id: string;
  title: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface MessageFile {
  file_id: string;
  file_title: string;
  attachment_type: "uploaded" | "mentioned";
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  files: MessageFile[];
  created_at: string;
}

export interface SendMessageResponse {
  user_message: Message;
  assistant_message: Message;
}