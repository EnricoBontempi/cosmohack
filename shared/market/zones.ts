// Where a listing is, roughly. A closed list: there is no field where an address could be typed.
import type { CityId } from "../catalog.ts";

export const ZONES: Record<CityId, readonly string[]> = {
  milan: ["Piola", "Città Studi", "Lambrate", "Bicocca", "Navigli", "Porta Romana", "Isola", "Bovisa"],
  madrid: ["Moncloa", "Argüelles", "Malasaña", "Lavapiés", "Chamberí", "Ciudad Universitaria", "Getafe", "Cuatro Caminos"],
  copenhagen: ["Nørrebro", "Vesterbro", "Østerbro", "Amager", "Frederiksberg", "Islands Brygge", "Valby", "Lyngby"],
  paris: ["Quartier Latin", "Bastille", "Belleville", "Montparnasse", "Batignolles", "Place d'Italie", "Canal Saint-Martin", "Cité Universitaire"],
  berlin: ["Neukölln", "Kreuzberg", "Wedding", "Friedrichshain", "Dahlem", "Prenzlauer Berg", "Moabit", "Charlottenburg"],
  lisbon: ["Arroios", "Alameda", "Campo de Ourique", "Graça", "Benfica", "Cidade Universitária", "Anjos", "Almada"],
  newyork: ["Greenwich Village", "Morningside Heights", "Bushwick", "Astoria", "Bed-Stuy", "East Village", "Washington Heights", "Fordham"],
  tokyo: ["Takadanobaba", "Shimokitazawa", "Hongo", "Koenji", "Kichijoji", "Mita", "Yotsuya", "Ikebukuro"],
  bangkok: ["Siam", "Ari", "Thonburi", "Phra Khanong", "Ratchathewi", "Bang Khen", "Sam Yan", "Salaya"],
  mumbai: ["Bandra", "Powai", "Andheri", "Dadar", "Fort", "Vile Parle", "Chembur", "Colaba"],
};

export const ELSEWHERE = "Elsewhere in the city";

export const isZone = (cityId: CityId, zone: string) => zone === ELSEWHERE || ZONES[cityId].includes(zone);

/** "around Piola", or "in Milan" for somewhere else. */
export const zonePhrase = (zone: string, city: string) => (zone === ELSEWHERE ? `in ${city}` : `around ${zone}`);
