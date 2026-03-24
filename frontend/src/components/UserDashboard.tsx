import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, AlertTriangle } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { axiosInstance } from "@/apis/axios";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function UserDashboard() {

  const navigate = useNavigate();

  const handleAboutClick = () => {
    navigate("/aboutUs");
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [selectedChatTitle, setSelectedChatTitle] = useState<string>("");
  const [refreshTrigger, setRefreshTrigger] = useState("");

  const handleChatSelect = async (collectionId: string, title: string) => {
    setSelectedChatId(collectionId);
    setSelectedChatTitle(title);
    setIsLoading(true);
    try {
      const res = await axiosInstance.get(`/chats/getChatsByCollectionId/${collectionId}`);
      const fetchedChats = res.data;
      const formattedMessages: ChatMessage[] = [];
      fetchedChats.forEach((chat: any) => {
        formattedMessages.push({ role: "user", content: chat.question });
        formattedMessages.push({ role: "assistant", content: chat.answer });
      });
      setMessages(formattedMessages);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    const currentQuestion = input;
    setInput("");
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("question", currentQuestion);

      const response = await axiosInstance.post("/user-query", formData);

      // Handle response: check for object with result/answer or direct string
      const aiText = response.data?.response ?? "No response from the server";

      const aiResponse: ChatMessage = {
        role: "assistant",
        content: aiText,
      };
      setMessages((prev) => [...prev, aiResponse]);

      // If a chat is selected, save the conversation to the database
      if (selectedChatId) {
        await axiosInstance.post("/chats/createChat", {
          collectionId: selectedChatId,
          question: currentQuestion,
          answer: aiText
        });
        setRefreshTrigger(`${selectedChatId}|${Date.now()}`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to get response");
    } finally {
      setIsLoading(false);
    }
  };


  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto"; // reset height
    textarea.style.height = textarea.scrollHeight + "px"; // set based on content
  }, [input]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);



  return (
    <div className="">
      <SidebarProvider>
        <AppSidebar onSelectChat={handleChatSelect} refreshTrigger={refreshTrigger} />
        <SidebarInset>
          <div className="flex flex-col h-screen overflow-hidden bg-neutral-900 text-gray-100">

            <header className="bg-neutral-800 sticky top-0 flex h-16 items-center justify-between gap-2 border-b px-4 z-10">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href="/userDashboard">AI Assistant</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{selectedChatTitle || "New Chat"}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>

              <button
                onClick={handleAboutClick}
                className="flex flex-row gap-1 bg-linear-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition"
              >
                <Sparkles className="size-4" />
                About Developer
              </button>
            </header>

            {!selectedChatId && (
              <div className="bg-yellow-900/20 border border-yellow-600/30 text-yellow-200 px-4 py-3 mx-4 mt-4 rounded-lg flex items-center gap-3 shadow-sm">
                <AlertTriangle className="size-5 text-yellow-500 shrink-0" />
                <p className="text-sm">
                  <span className="font-semibold">Temporary Chat:</span> Messages are not saved. Create a new chat or select an existing one to save history.
                </p>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${msg.role === "user"
                      ? "bg-gray-700 text-gray-100"
                      : "bg-neutral-800 text-gray-200"
                      }`}
                  >
                    <div className="[&>ul]:list-disc [&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-4 [&>strong]:font-bold">
                      <ReactMarkdown>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-neutral-800 text-gray-400 px-4 py-2 rounded-2xl text-sm animate-pulse">
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>


            <div className="border-t border-neutral-800 bg-neutral-900 p-4">
              <div className="flex items-end gap-3">
                <textarea
                  ref={textareaRef}
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={1}
                  className="flex-1 resize-none overflow-hidden bg-neutral-800 border border-neutral-700 rounded-2xl px-4 py-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-600 max-h-48"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="p-3 bg-gray-700 text-gray-100 rounded-full hover:bg-gray-600 disabled:opacity-40 transition"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>

          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
