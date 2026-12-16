import {
  ArrowRight, ArrowUpRight, BarChart3, Bot, Boxes, Brain, Check, ChevronDown, Clapperboard, Cloud, Code,
  Globe, Layers, Megaphone, Menu, MapPin, Palette, Phone, Rocket, Search, Share2, ShieldCheck, ShoppingCart,
  Sparkles, Target, Users, Workflow, X,
} from 'lucide-react'

const ICONS = {
  arrow: ArrowRight, 'arrow-up-right': ArrowUpRight, chart: BarChart3, bot: Bot, boxes: Boxes, brain: Brain,
  check: Check, chevron: ChevronDown, clapper: Clapperboard, cloud: Cloud, code: Code, globe: Globe,
  layers: Layers, megaphone: Megaphone, menu: Menu, pin: MapPin, palette: Palette, phone: Phone, rocket: Rocket,
  search: Search, share: Share2, shield: ShieldCheck, cart: ShoppingCart, sparkles: Sparkles,
  target: Target, users: Users, workflow: Workflow, close: X,
}

/** Thin wrapper so the whole app uses one icon vocabulary. Decorative by default. */
export default function Icon({ name, size = 18, className = '', ...props }) {
  const Cmp = ICONS[name]
  if (!Cmp) return null
  return <Cmp size={size} strokeWidth={1.75} aria-hidden="true" className={className} {...props} />
}
