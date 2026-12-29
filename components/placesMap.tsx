import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

// x / y = position on estonia_map.png in % (0 = left/top, 100 = right/bottom)
const PLACES = [
  { id: 'tallinn',   x: 46.7, y: 18.1, et: 'Tallinna vanalinn', en: 'Tallinn Old Town',   text: 'A medieval old town and UNESCO World Heritage site. Walk up to Toompea for the view over the roofs.' },
  { id: 'lahemaa',   x: 62.5, y: 20.0, et: 'Lahemaa',           en: 'Lahemaa National Park', text: 'Forests, bogs, coast and old manor houses. Try the Viru bog boardwalk.' },
  { id: 'narva',     x: 91.1, y: 21.0, et: 'Narva linnus',      en: 'Narva Castle',        text: 'A castle on the border river, facing the Ivangorod fortress on the Russian side.' },
  { id: 'haapsalu',  x: 31.6, y: 36.1, et: 'Haapsalu',          en: 'Haapsalu',            text: 'A small seaside town with a castle and the legend of the White Lady.' },
  { id: 'hiiumaa',   x: 15.0, y: 37.1, et: 'Hiiumaa',           en: 'Hiiumaa island',      text: 'A quiet island. Kõpu lighthouse is one of the oldest working lighthouses in the world.' },
  { id: 'saaremaa',  x: 14.0, y: 67.4, et: 'Saaremaa',          en: 'Saaremaa island',     text: 'The biggest island: Kuressaare castle, windmills and the Kaali meteorite crater.' },
  { id: 'soomaa',    x: 50.1, y: 54.7, et: 'Soomaa',            en: 'Soomaa National Park', text: 'Famous for the "fifth season": spring floods you can canoe through.' },
  { id: 'parnu',     x: 43.3, y: 61.0, et: 'Pärnu',             en: 'Pärnu',               text: 'Estonia\'s summer capital, with a long sandy beach.' },
  { id: 'viljandi',  x: 55.3, y: 66.4, et: 'Viljandi',          en: 'Viljandi',            text: 'Castle ruins and the Viljandi Folk Music Festival every summer.' },
  { id: 'tartu',     x: 72.6, y: 59.6, et: 'Tartu',             en: 'Tartu',               text: 'A university town: Toomemägi hill, the AHHAA science centre and the Estonian National Museum.' },
  { id: 'otepaa',    x: 71.0, y: 72.3, et: 'Otepää',            en: 'Otepää',              text: 'The "winter capital": ski trails, hills and lake Pühajärv.' },
  { id: 'munamagi',  x: 76.8, y: 83.0, et: 'Suur Munamägi',     en: 'Suur Munamägi',       text: 'The highest point in the Baltics (318 m), with a lookout tower on top.' },
];

export default function PlacesMap() {
  const [sel, setSel] = useState(PLACES[0].id);
  const place = PLACES.find((p) => p.id === sel)!;

  return (
    <View className="mb-4">
      {/* The map, with a pin for each place */}
      <View style={{ width: '100%', aspectRatio: 1536 / 1024 }} className="rounded-2xl overflow-hidden border-2 border-[#543666]">
        <Image source={require('../assets/images/estonia_map.png')} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        {PLACES.map((p) => {
          const on = p.id === sel;
          const size = on ? 18 : 12;
          return (
            <Pressable
              key={p.id}
              onPress={() => setSel(p.id)}
              hitSlop={12}
              style={{
                position: 'absolute',
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: size,
                height: size,
                marginLeft: -size / 2,
                marginTop: -size / 2,
                backgroundColor: on ? '#7F39A6' : '#543666',
                borderWidth: 2,
                borderColor: on ? 'white' : '#F3DEFF',
              }}
            />
          );
        })}
      </View>

      {/* The tapped place */}
      <View className="bg-[#FBF5FF] rounded-2xl border border-[#E2BFF6] p-4 mt-3">
        <Text className="font-inter font-bold text-lg text-[#543666]">{place.et}</Text>
        <Text className="font-inter text-sm text-[#875BA1]">{place.en}</Text>
        <Text className="font-inter text-base text-[#543666] mt-2 leading-6">{place.text}</Text>
      </View>
    </View>
  );
}