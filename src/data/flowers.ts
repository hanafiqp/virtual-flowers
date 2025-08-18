export interface Flower {
  id: string;
  name: string;
  message: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  emoji: string;
  description: string;
}

export const flowers: Record<string, Flower> = {
    "shark-flower": {
        id: "shark-flower",
        name: "Shark Flower Bouquet",
        message: "You&apos;re jawsome and you make my heart swim! 🦈💙",
        colors: {
            primary: "#1E40AF",
            secondary: "#3B82F6",
            accent: "#EC4899",
            background: "linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)"
        },
        emoji: "🦈",
        description: "On that special August 17th night, after discussing digital flowers, you adorably requested a shark-themed flower bouquet. Despite searching everywhere and finding nothing like it, your unique wish inspired me to create something special. Instead of giving up, I decided to build this website just for you, combining flowers with sharks in a way that&apos;s uniquely ours. This digital bloom represents how sometimes the most meaningful gifts come from the heart, even if they&apos;re a bit unconventional! 🌸🦈"
    },
    "rose-garden": {
        id: "rose-garden",
        name: "Rose Garden",
        message: "You are my eternal rose, forever blooming in my heart! 🌹",
        colors: {
            primary: "#DC143C",
            secondary: "#FFB6C1",
            accent: "#FF1493",
            background: "linear-gradient(135deg, #FFE4E1 0%, #FFB6C1 50%, #FF69B4 100%)"
        },
        emoji: "🌹",
        description: "Classic red roses, the timeless symbol of passionate love. Each petal represents a memory we&apos;ve created together, and every thorn reminds me that love is worth fighting for. Like roses in a garden, our love grows stronger with time, deeper with each season, and more beautiful with every passing day."
    },
    "sunflower-field": {
        id: "sunflower-field",
        name: "Sunflower Field",
        message: "You are my sunshine, you make me happy when skies are gray! ☀️",
        colors: {
            primary: "#FFD700",
            secondary: "#FFA500",
            accent: "#FF6347",
            background: "linear-gradient(135deg, #FFFACD 0%, #F0E68C 50%, #DAA520 100%)"
        },
        emoji: "🌻",
        description: "Sunflowers always turn their faces toward the sun, just like how I always turn to you for warmth and happiness. You brighten even my darkest days and make everything seem possible. Your smile is my sunshine, your laughter is my favorite melody, and your love is the light that guides me home."
    }
};

export const getFlowerById = (id: string): Flower | undefined => {
  return flowers[id];
};
