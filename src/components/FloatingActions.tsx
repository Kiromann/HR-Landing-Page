import { ScrollToTop } from "./ScrollToTop";
import { ChatAi } from "./ChatAi";

interface FloatingActionsProps {
    isChatOpen: boolean;
    onChatOpenChange: (isOpen: boolean) => void;
}

export function FloatingActions({ isChatOpen, onChatOpenChange }: FloatingActionsProps) {
    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-3">
            <ScrollToTop />
            <ChatAi isOpen={isChatOpen} onOpenChange={onChatOpenChange} />
        </div>
    )
}