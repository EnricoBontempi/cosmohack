import {
  Armchair, Beer, Bike, BookOpen, CircleDot, Clapperboard, Coffee, Compass, CookingPot, Croissant, Dices, Drumstick,
  Dumbbell, EyeOff, FileText, Fish, Flame, Footprints, Goal, GraduationCap, Guitar, House, IdCard, KeyRound, Lamp,
  Landmark, Languages, Library, MapPin, Martini, Megaphone, MessageCircle, MicVocal, Moon, Mountain, Palette,
  PartyPopper, Pizza, Sailboat, Sandwich, Ship, ShoppingBasket, Smartphone, Stamp, Store, Sunset, Tag, TrainFront,
  TrainTrack, TramFront, Trees, Utensils, UtensilsCrossed, Volleyball, Waves, Wind, Wine,
} from "lucide-react";
import { TOPICS } from "../../shared/catalog";
import { missionByKey } from "../../shared/missions";
import styles from "./TopicIcon.module.css";

const ICONS = {
  Armchair, Beer, Bike, BookOpen, CircleDot, Clapperboard, Coffee, Compass, CookingPot, Croissant, Dices, Drumstick,
  Dumbbell, EyeOff, FileText, Fish, Flame, Footprints, Goal, GraduationCap, Guitar, House, IdCard, KeyRound, Lamp,
  Landmark, Languages, Library, MapPin, Martini, Megaphone, MessageCircle, MicVocal, Moon, Mountain, Palette,
  PartyPopper, Pizza, Sailboat, Sandwich, Ship, ShoppingBasket, Smartphone, Stamp, Store, Sunset, Tag, TrainFront,
  TrainTrack, TramFront, Trees, Utensils, UtensilsCrossed, Volleyball, Waves, Wind, Wine,
};

export function TopicIcon({ topic, size = 16 }: { topic: string; size?: number }) {
  const found = TOPICS.find((t) => t.key === topic);
  if (!found) return null;
  const Icon = ICONS[found.icon];
  return <Icon className={styles.icon} size={size} aria-hidden />;
}

export function MissionIcon({ mission, size = 16 }: { mission: string; size?: number }) {
  const found = missionByKey(mission);
  if (!found) return null;
  const Icon = ICONS[found.icon];
  return <Icon className={styles.icon} size={size} aria-hidden />;
}
