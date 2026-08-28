import {
  HomeIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  FolderIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  Cog6ToothIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

const sidebarMenu = [
  {
    section: "Overview",
    items: [
      {
        title: "Dashboard",
        icon: HomeIcon,
        path: "/dashboard",
      },
    ],
  },

  {
    section: "AI Tools",
    items: [
      {
        title: "AI Teacher",
        icon: ChatBubbleLeftRightIcon,
        path: "/chat",
      },
      {
        title: "Essay Reviewer",
        icon: DocumentTextIcon,
        path: "/essay-reviewer",
      },
      {
        title: "Resume Analyzer",
        icon: FolderIcon,
        path: "/resume",
      },
      {
        title: "Resume History",
        icon: FolderIcon,
        path: "/history",
      },
    ],
  },

  {
    section: "Admissions",
    items: [
      {
        title: "College Matcher",
        icon: AcademicCapIcon,
        path: "/college-matcher",
      },
      {
        title: "Saved Universities",
        icon: FolderIcon,
        path: "/saved-universities",
      },
      {
        title: "Application Tracker",
        icon: FolderIcon,
        path: "/application-tracker",
      },
      {
        title: "Admission Plan",
        icon: RocketLaunchIcon,
        path: "/action-plan",
      },
    ],
  },

  {
    section: "Account",
    items: [
      {
        title: "Profile",
        icon: UserCircleIcon,
        path: "/profile",
      },
      {
        title: "Settings",
        icon: Cog6ToothIcon,
        path: "/settings",
      },
    ],
  },
];

export default sidebarMenu;