// Iconos en línea: lucide-static (ISC) para servicios y UI, simple-icons (CC0) para redes.
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  Beer,
  Brush,
  CalendarCheck,
  Car,
  ChefHat,
  CircleDot,
  ClipboardCheck,
  Clock,
  Coffee,
  Disc,
  Droplet,
  Droplets,
  Dumbbell,
  Eye,
  Feather,
  Footprints,
  Gauge,
  Globe,
  Hand,
  HandHeart,
  HeartPulse,
  MapPin,
  Martini,
  MessageCircle,
  Navigation,
  PersonStanding,
  Phone,
  Pizza,
  Palette,
  Salad,
  Scissors,
  Smile,
  Snowflake,
  Soup,
  Sparkles,
  SprayCan,
  Stethoscope,
  Sun,
  Syringe,
  Utensils,
  UtensilsCrossed,
  Wine,
  Wrench,
  X,
  Cake,
  Brain,
  Settings,
  Truck,
  Leaf,
  Gem,
} from 'lucide-static';
import { siFacebook, siInstagram, siTiktok, siWhatsapp } from 'simple-icons';
import type { Sector } from './demo';

export const ui = {
  phone: Phone,
  whatsapp: MessageCircle,
  pin: MapPin,
  clock: Clock,
  route: Navigation,
  globe: Globe,
  arrow: ArrowRight,
  close: X,
  calendar: CalendarCheck,
};

function brand(path: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
}

export const brands = {
  instagram: brand(siInstagram.path),
  facebook: brand(siFacebook.path),
  tiktok: brand(siTiktok.path),
  whatsapp: brand(siWhatsapp.path),
  web: Globe,
};

type Rule = [RegExp, string];

const rules: Record<Sector, Rule[]> = {
  hosteleria: [
    [/desayun|cafe|churro|tostada|merienda/, Coffee],
    [/cana|cerveza|vermut|tercio/, Beer],
    [/vino|bodega/, Wine],
    [/copa|coctel|cocktail|gin/, Martini],
    [/tapa|racion|pincho|montadito/, UtensilsCrossed],
    [/menu|cocina|plato|almuerzo|comida|cena/, ChefHat],
    [/pizza/, Pizza],
    [/ensalada|vegetarian|vegano/, Salad],
    [/arroz|paella|guiso|cuchara|sopa/, Soup],
    [/terraza|exterior|patio/, Sun],
    [/tarta|postre|pasteler|dulce/, Cake],
    [/domicilio|llevar|reparto/, Truck],
  ],
  belleza: [
    [/corte|cortar|barber|barba/, Scissors],
    [/color|tinte|mecha|balayage/, Palette],
    [/peinad|recogid|novia|evento/, Sparkles],
    [/manicura|pedicura|una/, Hand],
    [/pestana|ceja|mirada/, Eye],
    [/tratamiento|keratina|hidrata|alisado/, Droplets],
    [/depila/, Feather],
    [/maquilla/, Brush],
    [/facial|piel|limpieza/, Gem],
    [/natural|organico/, Leaf],
  ],
  talleres: [
    [/itv|revision|pre-?itv/, ClipboardCheck],
    [/neumatico|rueda|alinea|equilibra/, CircleDot],
    [/freno|pastilla|disco/, Disc],
    [/aceite|filtro|mantenimiento/, Droplet],
    [/electric|bateria|arranque/, BatteryCharging],
    [/diagnos|centralita|averia/, Gauge],
    [/aire acondicionado|climatiza|a\/c/, Snowflake],
    [/chapa|pintura|carroceria/, SprayCan],
    [/embrague|distribucion|caja de cambios|motor/, Settings],
    [/grua|recogida/, Truck],
    [/coche|vehiculo|sustitucion/, Car],
  ],
  salud: [
    [/dental|dentist|diente|ortodon|limpieza bucal|implante/, Smile],
    [/deport|ejercicio|entrenamiento/, Dumbbell],
    [/masaje|terapia manual|descontractur/, HandHeart],
    [/pilates|postura|espalda|hipopresiv/, PersonStanding],
    [/rehabilita|lesion|recupera/, Footprints],
    [/puncion|aguja|acupuntura|infiltra/, Syringe],
    [/psicolog|mental|ansiedad/, Brain],
    [/fisio|osteopat|suelo pelvico/, Activity],
    [/consulta|medic|revision|valoracion|diagnos/, Stethoscope],
  ],
};

const fallback: Record<Sector, string> = {
  hosteleria: Utensils,
  belleza: Sparkles,
  talleres: Wrench,
  salud: HeartPulse,
};

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function serviceIcon(sector: Sector, nombre: string): string {
  const text = fold(nombre);
  const rule = rules[sector].find(([pattern]) => pattern.test(text));
  return rule ? rule[1] : fallback[sector];
}
