import { Image, View } from 'react-native';
import { clothesImages } from '../lib/clothesImages';

const RATIO = 338 / 936; // width ÷ height of every layer

// What the character wears when nothing else is equipped in that slot
const DEFAULTS: Record<string, string> = { bottom: 'bottom_sweats', top: 'top_tank' };

// Drawing order: later layers go on top of earlier ones
const LAYERS = ['bottom', 'top'];

// body: 'body' (girl) or 'body_boy'
export default function Character({ equipped = {}, height = 240, body = 'body' }: { equipped?: Record<string, string>; height?: number; body?: string }) {
  const size = { width: height * RATIO, height };

  return (
    <View style={size}>
      {/* The body always goes first, at the bottom of the stack */}
      <Image source={clothesImages[body] ?? clothesImages.body} style={[size, { position: 'absolute' }]} resizeMode="contain" />

      {/* Then each clothing slot, in LAYERS order */}
      {LAYERS.map((slot) => {
        const key = equipped[slot] ?? DEFAULTS[slot];
        // The boy has his own cut of each item, if one exists
        const src = (body === 'body_boy' && clothesImages[key + '_boy']) || clothesImages[key];
        return src ? (
          <Image key={slot} source={src} style={[size, { position: 'absolute' }]} resizeMode="contain" />
        ) : null;
      })}
    </View>
  );
}