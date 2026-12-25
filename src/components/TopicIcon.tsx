import {
  Beer, BookOpen, Coffee, Compass, CookingPot, Dumbbell, EyeOff, FileText, House, Landmark, Languages, Library,
  MapPin, MessageCircle, Moon, Mountain, PartyPopper, Sandwich, Smartphone, TramFront, Utensils, Volleyball,
} from "lucide-react";
import { MISSIONS, TOPICS } from "../../shared/catalog";
import styles from "./TopicIcon.module.css";

const ICONS = {
  Beer, BookOpen, Coffee, Compass, CookingPot, Dumbbell, EyeOff, FileText, House, Landmark, Languages, Library,
  MapPin, MessageCircle, Moon, Mountain, PartyPopper, Sandwich, Smartphone, TramFront, Utensils, Volleyball,
};

export function TopicIcon({ topic, size = 16 }: { topic: string; size?: number }) {
  const found = TOPICS.find((t) => t.key === topic);
  if (!found) return null;
  const Icon = ICONS[found.icon];
  return <Icon className={styles.icon} size={size} aria-hidden />;
}

export function MissionIcon({ mission, size = 16 }: { mission: string; size?: number }) {
  const found = MISSIONS.find((m) => m.key === mission);
  if (!found) return null;
  const Icon = ICONS[found.icon];
  return <Icon className={styles.icon} size={size} aria-hidden />;
}
