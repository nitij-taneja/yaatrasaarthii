import {
  MessageCircle,
  Map,
  Calendar,
  Users,
  Home,
  Leaf,
  BookOpen,
  ShoppingBag,
  Activity,
  BarChart3,
  Globe,
  Sparkles,
  UtensilsCrossed,
  PartyPopper,
  User,
  LogOut
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/auth/auth-provider";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const mainItems = [
  {
    title: "AI Guide",
    url: "/chat",
    icon: MessageCircle,
    description: "Chat with your spiritual travel companion",
  },
  {
    title: "Explore Sites",
    url: "/sites",
    icon: Map,
    description: "Discover pilgrimage destinations",
  },
  {
    title: "Plan Journey",
    url: "/itinerary",
    icon: Calendar,
    description: "Create your yatra itinerary",
  },
  {
    title: "Crowd Insights",
    url: "/crowd",
    icon: BarChart3,
    description: "Real-time crowd predictions",
  },
];

const experienceItems = [
  {
    title: "AI Album Creator",
    url: "/album",
    icon: Activity,
    description: "Create spiritual stories from your photos",
  },
  {
    title: "Explore Feed",
    url: "/explore",
    icon: Sparkles,
    description: "Share & discover journeys",
  },
  {
    title: "Homestays",
    url: "/homestays",
    icon: Home,
    description: "Authentic local accommodations",
  },
  {
    title: "Yoga & Meditation",
    url: "/yoga",
    icon: Globe,
    description: "Wellness and spiritual practices",
  },
];

const cultureItems = [
  {
    title: "Cultural Heritage",
    url: "/heritage",
    icon: BookOpen,
    description: "Shlokas, stories & traditions",
  },
  {
    title: "Food Culture",
    url: "/food",
    icon: UtensilsCrossed,
    description: "Traditional Uttarakhand cuisine",
  },
  {
    title: "Festivals",
    url: "/festivals",
    icon: PartyPopper,
    description: "Celebrations of Devbhoomi",
  },
  {
    title: "Artisan Market",
    url: "/artisans",
    icon: ShoppingBag,
    description: "Support local craftspeople",
  },
];

const sustainabilityItems = [
  {
    title: "Eco Tourism",
    url: "/eco",
    icon: Leaf,
    description: "Sustainable travel practices",
  },
];

function SidebarFooterContent() {
  const { logout } = useAuth();

  return (
    <div className="space-y-2">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild>
            <Link href="/profile">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton onClick={logout}>
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  );
}

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 bg-gradient-to-br from-orange-50 to-purple-50 border-b border-orange-200">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-purple-500 text-white shadow-lg">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-orange-900">YaatrasAATHI</h1>
            <p className="text-xs text-orange-700">Your Spiritual Travel Companion</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Experiences</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {experienceItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Culture & Traditions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {cultureItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Sustainability</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sustainabilityItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      <Badge variant="secondary" className="ml-auto text-xs">
                        New
                      </Badge>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarFooterContent />
      </SidebarFooter>
    </Sidebar>
  );
}
