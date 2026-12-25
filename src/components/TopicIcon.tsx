import {
  Armchair, Beer, Bike, BookMarked, BookOpen, CircleDot, Clapperboard, Coffee, Compass, CookingPot, Croissant,
  Crown, Dices, Donut, Drumstick, Dumbbell, EyeOff, FileText, Fish, Flame, Flower2, Footprints,
  Gem, Goal, GraduationCap, Guitar, House, IdCard, Joystick, KeyRound, Lamp, Landmark, Languages,
  Library, MapPin, MapPinHouse, Martini, Megaphone, MessageCircle, MicVocal, Moon, Mountain, Palette, PartyPopper,
  Pizza, Radio, Sailboat, Sandwich, Ship, ShoppingBasket, Smartphone, Soup, Sprout, Stamp, Store,
  Sunset, Tag, Theater, TrainFront, TrainTrack, TramFront, Trees, Trophy, Utensils, UtensilsCrossed, Volleyball,
  Waves, Wind, Wine,
} from "lucide-react";
import { TOPICS } from "../../shared/catalog";
import { missionByKey } from "../../shared/missions";
import styles from "./TopicIcon.module.css";

const ICONS = {
  Armchair, Beer, Bike, BookMarked, BookOpen, CircleDot, Clapperboard, Coffee, Compass, CookingPot, Croissant,
  Crown, Dices, Donut, Drumstick, Dumbbell, EyeOff, FileText, Fish, Flame, Flower2, Footprints,
  Gem, Goal, GraduationCap, Guitar, House, IdCard, Joystick, KeyRound, Lamp, Landmark, Languages,
  Library, MapPin, MapPinHouse, Martini, Megaphone, MessageCircle, MicVocal, Moon, Mountain, Palette, PartyPopper,
  Pizza, Radio, Sailboat, Sandwich, Ship, ShoppingBasket, Smartphone, Soup, Sprout, Stamp, Store,
  Sunset, Tag, Theater, TrainFront, TrainTrack, TramFront, Trees, Trophy, Utensils, UtensilsCrossed, Volleyball,
  Waves, Wind, Wine,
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
