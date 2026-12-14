export function ago(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export function scoreLabel(score) {
  return `${Math.round(score * 100)}%`;
}

export const POST_EMOJIS = ["⚡", "🔥", "💸", "🍕", "🛍️", "💳", "🚗", "✨", "🎉", "🤝", "📡", "📢"];
