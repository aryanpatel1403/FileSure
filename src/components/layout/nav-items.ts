import { Building2, Layers, MapPin, ShieldCheck } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'checker', label: 'Checker', href: '/', icon: ShieldCheck },
  { id: 'anatomy', label: 'CIN Anatomy', href: '/anatomy', icon: Layers },
  { id: 'states', label: 'State & RoC Codes', href: '/states', icon: MapPin },
  { id: 'types', label: 'Company Types', href: '/types', icon: Building2 },
] as const;

export function isNavItemActive(
  item: (typeof NAV_ITEMS)[number],
  pathname: string | null,
): boolean {
  if (item.href === '/') {
    return pathname === '/' || pathname === '' || pathname === null;
  }
  return pathname === item.href || (pathname?.startsWith(`${item.href}/`) ?? false);
}
