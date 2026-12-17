import { Globe, Layers, PlayCircle, Smartphone, Wrench } from "lucide-react";

const icons = {
  "android-app-development": Smartphone,
  "flutter-app-development": Layers,
  "react-native-development": Smartphone,
  "web-app-development": Globe,
  "app-maintenance": PlayCircle,
  "android-development": Smartphone,
  "flutter-development": Layers,
  "web-development": Globe,
};

export function ServiceIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  const Icon = icons[slug as keyof typeof icons] || Wrench;
  return <Icon size={size} strokeWidth={1.8} aria-hidden />;
}
