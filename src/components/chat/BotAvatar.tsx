import { cn } from '@/lib/utils';

interface BotAvatarProps {
  name: string;
  avatar?: string;
  className?: string;
}

export const BotAvatar = ({ name, avatar, className }: BotAvatarProps) => {
  const initial = (name?.[0] || 'B').toUpperCase();
  const label = avatar && avatar.length <= 3 ? avatar : initial;
  return (
    <div
      aria-label={name}
      className={cn(
        'inline-flex items-center justify-center size-10 rounded-full border border-border shadow-sm select-none',
        'bg-[hsl(var(--accent))] text-[hsl(var(--foreground))] relative overflow-hidden',
        className
      )}
      style={{ boxShadow: 'var(--shadow-soft)' as any }}
    >
      <span className="absolute inset-0 opacity-20 hero-gradient" />
      <span className="relative z-10 font-semibold">{label}</span>
    </div>
  );
};

export default BotAvatar;
