"use client";

import { useRouter } from "next/navigation";
import { useCreateChat } from "@/hooks/useChats";
import Sidebar from "@/components/Sidebar";

export default function ChatsIndexPage() {
  const router = useRouter();
  const createChat = useCreateChat();

  const handleNewChat = async () => {
    const chat = await createChat.mutateAsync("New chat");
    router.push(`/chats/${chat.id}`);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans','Helvetica Neue',sans-serif", background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#444", gap: "16px" }}>
        <div style={{ fontSize: "32px", opacity: 0.3 }}>✦</div>
        <div style={{ fontSize: "14px" }}>Select a chat or start a new one</div>
        <button onClick={handleNewChat}
          style={{ padding: "10px 20px", background: "#1e1e1e", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#e8e6e1", cursor: "pointer", fontSize: "13px", fontFamily: "inherit" }}>
          New chat
        </button>
      </div>
    </div>
  );
}