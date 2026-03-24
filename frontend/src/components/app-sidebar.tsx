import { ChevronRight, Star, StarOff, Search } from "lucide-react"
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
    SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
    SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavUser } from "./nav-user"
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useEffect, useState } from "react"
import { Bot } from "lucide-react"
import { useAppSelector } from "@/hooks/useAppSelector"
import aiTourGuideLogo from "../../public/aiTourGuide_logo.png";
import { motion } from "framer-motion";


import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"
import { axiosInstance } from "@/apis/axios"

export interface ISidebarItem {
    collectionId: string
    title: string
    chatsCount?: number
    isFavorite?: boolean
    onOpen?: boolean
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    onSelectChat: (id: string, title: string) => void;
    refreshTrigger?: string;
}

export function AppSidebar({ onSelectChat, refreshTrigger, ...props }: AppSidebarProps) {

    const userData = useAppSelector((state) => state.user)
    const user = {
        name: userData.name ?? "User name",
        email: userData.email ?? "user@example.com",
        avatar: aiTourGuideLogo,
        id: userData.id ?? "userId"
    }


    const [openFavorites, setOpenFavorites] = useState(true)
    const [openChats, setOpenChats] = useState(true)



    const [favorites, setFavorites] = useState<ISidebarItem[]>([])
    const [chats, setChats] = useState<ISidebarItem[]>([])
    const [activeChatId, setActiveChatId] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        if (!refreshTrigger) return;
        const [id] = refreshTrigger.split('|');
        if (!id) return;

        setChats(prev => prev.map(item => 
            item.collectionId === id ? { ...item, chatsCount: (item.chatsCount || 0) + 1 } : item
        ));
        setFavorites(prev => prev.map(item => 
            item.collectionId === id ? { ...item, chatsCount: (item.chatsCount || 0) + 1 } : item
        ));
    }, [refreshTrigger]);

    const filteredFavorites = favorites.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredChats = chats.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // calculate flex distribution
    let favoritesFlex = 0
    let chatsFlex = 0

    if (openFavorites && openChats) {
        favoritesFlex = 0.4
        chatsFlex = 0.6
    } else if (openFavorites) {
        favoritesFlex = 0.4
        chatsFlex = 0.6
    } else if (openChats) {
        favoritesFlex = 0
        chatsFlex = 1
    }


    // When user clicks a chat collection in the sidebar
    const selectChat = async (id: string) => {
        try {
            setActiveChatId(id);
            const item = chats.find(c => c.collectionId === id) || favorites.find(c => c.collectionId === id);
            onSelectChat(id, item?.title || "Chat");
        }catch(error){
            console.error(error)
        }
    };


    // Handler for toggling favorites
    const handleFavorite = async (id: string) => {
        const originalChats = [...chats];
        const originalFavorites = [...favorites];

        let itemToToggle = originalFavorites.find(item => item.collectionId === id);
        const isCurrentlyFavorite = !!itemToToggle;

        if (!itemToToggle) {
            itemToToggle = originalChats.find(item => item.collectionId === id);
        }

        if (!itemToToggle) return;

        // Optimistic UI update
        if (isCurrentlyFavorite) {
            // Move from favorites to chats
            setFavorites(originalFavorites.filter(item => item.collectionId !== id));
            setChats([{ ...itemToToggle, isFavorite: false }, ...originalChats]);
        } else {
            // Move from chats to favorites
            setChats(originalChats.filter(item => item.collectionId !== id));
            setFavorites([{ ...itemToToggle, isFavorite: true }, ...originalFavorites]);
        }

        try {
            await axiosInstance.post(`/chats/toggleFavorite/${id}`);
            toast.success(`Chat moved to ${isCurrentlyFavorite ? 'chats' : 'favorites'}.`);
        } catch (err) {
            console.error(err);
            toast.error("Failed to toggle favorite");
            // Revert UI on error
            setChats(originalChats);
            setFavorites(originalFavorites);
        }
    };



    const [creatingCollection, setCreatingCollection] = useState(false)
    const [newCollectionTitle, setNewCollectionTitle] = useState("")

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            // Ctrl/Cmd + N opens "New Chat"
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
                e.preventDefault();
                setCreatingCollection(true);
            }
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);


    useEffect(() => {
        async function loadInitial() {
            try {
                const response= await axiosInstance.get(`/chats/getCollectionsByUserId/${user.id}`)
                if(!response.data){
                    toast.error("Error in fetching your conversations");
                    return;
                }
                const allChats= response.data;
                const favChats= allChats.filter((chat: ISidebarItem) => chat.isFavorite === true);
                const chats= allChats.filter((chat: ISidebarItem) => chat.isFavorite === false);
                setFavorites(favChats);
                setChats(chats);
            } catch (err) {
                console.error(err);
                toast.error("Failed to load sidebar data");
            }
        }
        loadInitial();
    }, []);

    const resetForm = () => {
        setNewCollectionTitle("");
    };

    const handleCreate = async () => {
        if (!newCollectionTitle.trim()) {
            toast.error("Please provide a name for the chat");
            return;
        }
        setLoading(true);
        try {
            const payload = { title: newCollectionTitle.trim(), userId:  user.id};
            const res = await axiosInstance.post("/chats/createCollection", payload);
            if (!res) throw new Error("Failed to create chat (mock)");
            const created = res.data;
            const newChat: ISidebarItem = { collectionId: created.id, title: created.title, chatsCount: 0, isFavorite: false };
            setChats((prev) => [newChat, ...prev]);
            setNewCollectionTitle("");
            setCreatingCollection(false);
            onSelectChat(created.id, created.title);
            setActiveChatId(created.id);
            toast.success("Chat created");
            resetForm();
        } catch (err) {
            console.error(err);
            toast.error("Failed to create chat");
        } finally {
            setLoading(false);
        }
    };


    return (
        <Sidebar side="left" variant="inset" collapsible="offcanvas" {...props}>
            <SidebarHeader>

                <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground border-2"
                >
                    <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                        <Bot className="size-6" />
                    </div>
                    <div className="flex flex-col gap-0.5 leading-none">
                        <span className="font-medium">Ai Tour Guide</span>
                    </div>
                </SidebarMenuButton>

                <div className="relative px-2">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input 
                        placeholder="Search chats..." 
                        className="pl-9 h-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>


                <div className="flex items-center gap-2">
                    <Dialog open={creatingCollection} onOpenChange={setCreatingCollection}>
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="flex items-center gap-2 rounded-md border px-3 py-2 hover:shadow-sm"
                                aria-label="Create new chat"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="text-sm">New Collection</span>
                            </Button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-[520px] border-b-2 border-b-white">
                            <DialogHeader>
                                <DialogTitle>Create a new collection</DialogTitle>
                            </DialogHeader>

                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.18 }}
                                className="grid gap-4 py-2"
                            >
                                <div className="grid gap-1">
                                    <Label htmlFor="chat-name" className="mb-2">Collection name</Label>
                                    <Input
                                        id="chat-name"
                                        placeholder="e.g. Weekend trip planner"
                                        value={newCollectionTitle}
                                        onChange={(e) => setNewCollectionTitle(e.target.value)}
                                    />
                                </div>


                                <p className="text-xs text-muted-foreground">
                                    Tip: press <kbd className="rounded border px-1">Ctrl/Cmd + N</kbd> to open this quickly.
                                </p>

                                <DialogFooter>
                                    <div className="flex items-center justify-end gap-2 w-full">
                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                setCreatingCollection(false);
                                                resetForm();
                                            }}
                                        >
                                            Cancel
                                        </Button>

                                        <Button onClick={handleCreate} disabled={loading}>
                                            {loading ? "Creating..." : "Create collection"}
                                        </Button>
                                    </div>
                                </DialogFooter>
                            </motion.div>
                        </DialogContent>
                    </Dialog>
                </div>


            </SidebarHeader>

            <SidebarContent className="flex flex-col h-full overflow-hidden">

                <Collapsible
                    key="Favorites"
                    open={openFavorites}
                    onOpenChange={setOpenFavorites}
                    className={openFavorites ? "group/collapsible flex flex-col min-h-0 transition-[flex] duration-300" : "group/collapsible flex flex-col min-h-0 mb-5 transition-[flex] duration-300"}
                    style={{ flex: favoritesFlex }}
                >
                    <SidebarGroup className="flex flex-col h-full min-h-0">
                        <SidebarGroupLabel
                            asChild
                            className="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm px-3 py-2"
                        >
                            <CollapsibleTrigger>
                                {"Favorites"}
                                <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </CollapsibleTrigger>
                        </SidebarGroupLabel>

                        <CollapsibleContent className="flex-1 min-h-0 overflow-hidden">
                            <div className="h-full overflow-y-auto pr-1 gap-3">
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {filteredFavorites.map((item) => (
                                            <SidebarMenuItem key={item.collectionId}>
                                                <SidebarMenuButton 
                                                    className="flex justify-between items-center data-[active=true]:bg-neutral-800 data-[active=true]:border-neutral-700"
                                                    onClick={() => selectChat(item.collectionId)}
                                                    isActive={activeChatId === item.collectionId}
                                                >
                                                    <span>{item.title}</span>
                                                    <div className="flex gap-2">
                                                        <span className="text-xs text-muted-foreground">
                                                            {item.chatsCount}
                                                        </span>
                                                        <button onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleFavorite(item.collectionId);
                                                        }}>
                                                            {item.isFavorite ? (
                                                                <Star className="size-4 text-yellow-500" />
                                                            ) : (
                                                                <StarOff className="size-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </div>
                        </CollapsibleContent>
                    </SidebarGroup>
                </Collapsible>

                <Collapsible
                    key="Chats"
                    open={openChats}
                    onOpenChange={setOpenChats}
                    className={openChats ? "group/collapsible flex flex-col min-h-0 transition-[flex] duration-300" : "group/collapsible flex flex-col min-h-0 mb-5 transition-[flex] duration-300"}
                    style={{ flex: chatsFlex }}
                >
                    <SidebarGroup className="flex flex-col h-full min-h-0">
                        <SidebarGroupLabel
                            asChild
                            className="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm px-3 py-2"
                        >
                            <CollapsibleTrigger>
                                {"Collections"}
                                <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </CollapsibleTrigger>


                        </SidebarGroupLabel>

                        <CollapsibleContent className="flex-1 min-h-0 overflow-hidden">
                            <div className="h-full overflow-y-auto pr-1 gap-3">
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {filteredChats.map((item) => (
                                            <SidebarMenuItem key={item.collectionId}>
                                                <SidebarMenuButton
                                                    className="flex justify-between items-center data-[active=true]:bg-neutral-800 data-[active=true]:border-neutral-700"
                                                    onClick={() => selectChat(item.collectionId)}
                                                    isActive={activeChatId === item.collectionId}
                                                >
                                                    <span>{item.title}</span>
                                                    <div className="flex gap-2">
                                                        <span className="text-xs text-muted-foreground">{item.chatsCount}</span>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleFavorite(item.collectionId);
                                                            }}
                                                        >
                                                            {item.isFavorite ? <Star className="size-4 text-yellow-500" /> : <StarOff className="size-4" />}
                                                        </button>
                                                    </div>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        ))}

                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </div>
                        </CollapsibleContent>
                    </SidebarGroup>
                </Collapsible>


            </SidebarContent>

            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
        </Sidebar>
    )
}