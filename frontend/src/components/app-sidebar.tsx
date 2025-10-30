import { ChevronRight } from "lucide-react"
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
    SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
    SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavUser } from "./nav-user"
import { SearchForm } from "./ui/search-form"
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useState } from "react"
import { Bot } from "lucide-react"
import { useAppSelector } from "@/hooks/useAppSelector"
import aiTourGuideLogo from "../../public/aiTourGuide_logo.png";


const navMain = [
    {
        title: "Favorites",
        url: "#",
        items: [
            { title: "Installation", url: "#" },
            { title: "Project Structure", url: "#" },
            { title: "Database", url: "#" },
            { title: "API Setup", url: "#" },
            { title: "UI Design", url: "#" },
            { title: "Auth Config", url: "#" },
            { title: "More Items", url: "#" },
        ],
    },
    {
        title: "Recent Chats",
        url: "#",
        items: [
            { title: "Routing", url: "#" },
            { title: "Data Fetching", url: "#", isActive: true },
            { title: "Rendering", url: "#" },
            { title: "Caching", url: "#" },
            { title: "Styling", url: "#" },
            { title: "Optimizing", url: "#" },
            { title: "Configuring", url: "#" },
            { title: "Testing", url: "#" },
            { title: "Authentication", url: "#" },
            { title: "Deploying", url: "#" },
            { title: "Upgrading", url: "#" },
            { title: "Examples", url: "#" },
            { title: "Routing", url: "#" },
            { title: "Data Fetching", url: "#", isActive: true },
            { title: "Rendering", url: "#" },
            { title: "Caching", url: "#" },
            { title: "Styling", url: "#" },
            { title: "Optimizing", url: "#" },
            { title: "Configuring", url: "#" },
            { title: "Testing", url: "#" },
            { title: "Authentication", url: "#" },
            { title: "Deploying", url: "#" },
            { title: "Upgrading", url: "#" },
            { title: "Examples", url: "#" },
        ],
    },
]

export function AppSidebar() {
    const [openFavorites, setOpenFavorites] = useState(true)
    const [openChats, setOpenChats] = useState(true)

    const userData= useAppSelector((state) => state.user)

    const user = {
        name: userData.name ?? "User name",
        email: userData.email ?? "user@example.com",
        avatar: aiTourGuideLogo,
    }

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


    return (
        <Sidebar side="left" variant="inset" collapsible="offcanvas">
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
                        <span className="">v 1.0.0</span>
                    </div>
                </SidebarMenuButton>

                <SearchForm />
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
                                        {navMain[0].items.map((subItem) => (
                                            <SidebarMenuItem key={subItem.title}>
                                                <SidebarMenuButton asChild isActive={subItem.isActive}>
                                                    <a href={subItem.url}>{subItem.title}</a>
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
                                {"Chats"}
                                <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </CollapsibleTrigger>
                        </SidebarGroupLabel>

                        <CollapsibleContent className="flex-1 min-h-0 overflow-hidden">
                            <div className="h-full overflow-y-auto pr-1 gap-3">
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {navMain[1].items.map((subItem) => (
                                            <SidebarMenuItem key={subItem.title}>
                                                <SidebarMenuButton asChild isActive={subItem.isActive}>
                                                    <a href={subItem.url}>{subItem.title}</a>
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