import {
  Ban,
  Calendar,
  CircleQuestionMark,
  Crown,
  FileText,
  Layers,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

const items: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/regras", label: "Regras", icon: FileText },
  { href: "/banlist", label: "Banlist", icon: Ban },
  { href: "/faq", label: "Perguntas frequentes", icon: CircleQuestionMark },
  { href: "/eventos", label: "Eventos", icon: Calendar },
  { href: "/hall-da-fama", label: "Hall da Fama", icon: Sparkles },
  { href: "/campeoes", label: "Campeões", icon: Crown },
  { href: "/decks", label: "Decks", icon: Layers },
];

interface NavigationProps {
  showIcons?: boolean;
  itemClass?: string;
  listClass?: string;
  onNavigate?: () => void;
}

export function Navigation({
  showIcons = false,
  itemClass = "",
  listClass = "",
  onNavigate,
}: NavigationProps) {
  return (
    <ul className={listClass}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={itemClass} onClick={onNavigate}>
            {showIcons && <item.icon className="size-4 mr-2" aria-hidden="true" />}
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
