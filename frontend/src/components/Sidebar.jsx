import {
  HomeIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  FolderIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
} from "@heroicons/react/24/outline";

import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Sidebar() {
  const navigate = useNavigate();

  const logout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const menu = [
    {
      title: "Dashboard",
      icon: HomeIcon,
      path: "/dashboard",
    },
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
      title: "Admission Plan",
      icon: RocketLaunchIcon,
      path: "/action-plan",
    },
    {
      title: "Settings",
      icon: Cog6ToothIcon,
      path: "#",
    },
  ];

  return (
    <div className="w-72 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col">

      <div className="p-8">

        <h1 className="text-3xl font-bold">
          EduBridgeAI
        </h1>

        <p className="text-gray-400 mt-2">
          AI College Platform
        </p>

      </div>

      <div className="flex-1">

        {menu.map((item) => (
          <button
            key={item.title}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center gap-4 px-8 py-4 hover:bg-slate-800 transition"
          >
            <item.icon className="w-6 h-6" />

            <span>{item.title}</span>
          </button>
        ))}

      </div>

      <button
        onClick={logout}
        className="flex items-center gap-4 px-8 py-6 hover:bg-red-600 transition"
      >
        <ArrowLeftOnRectangleIcon className="w-6 h-6" />

        Logout
      </button>

    </div>
  );
}
