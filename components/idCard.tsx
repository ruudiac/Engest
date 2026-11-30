import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import Character from './character';

const CARD = require('../assets/images/id_card.png');
const CARD_W = 1560; // size of the card image in pixels
const CARD_H = 1008;

// Where the photo goes, in pixels of the card image (the empty area on the left)
const PHOTO = { x: 75, y: 225, w: 410, h: 530 };

type Props = { name: string; level: number; xp: number; body: string; lessons: number; since: string; equipped: Record<string, string> };

export default function IdCard({ name, level, xp, lessons, since, equipped, body }: Props) {
  const [w, setW] = useState(0);
  const s = w / CARD_W; // turns card-image pixels into screen size

  // One value under each label: x and y in pixels of the card image
  const fields = [
    { x: 760, y: 288, value: name.toUpperCase() }, // under NIMI / NAME
    { x: 760, y: 418, value: `${level}` }, // under TASE / LEVEL
    { x: 760, y: 530, value: `${xp}` }, // under XP
    { x: 1108, y: 530, value: `${lessons}` }, // under TUNNID / LESSONS
    { x: 760, y: 665, value: since }, // under LIIGE ALATES / MEMBER SINCE
  ];

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ width: '100%', aspectRatio: CARD_W / CARD_H }}
    >
      <Image source={CARD} style={{ position: 'absolute', width: '100%', height: '100%' }} />

      {w > 0 && (
        <>
          {/* Passport photo: the paper doll, zoomed in on head and shoulders */}
          <View
            style={{
              position: 'absolute',
              left: PHOTO.x * s,
              top: PHOTO.y * s,
              width: PHOTO.w * s,
              height: PHOTO.h * s,
              overflow: 'hidden',
              borderRadius: 4,
              backgroundColor: '#E6ECF2',
              alignItems: 'center',
            }}
          >
          <Character equipped={equipped} body={body} height={PHOTO.h * s * 2.2} />
          </View>

          {fields.map((f, i) => (
            <Text
              key={i}
              className="font-pixel"
              style={{ position: 'absolute', left: f.x * s, top: f.y * s, fontSize: 46 * s, color: '#1E2A78' }}
            >
              {f.value}
            </Text>
          ))}
        </>
      )}
    </View>
  );
}