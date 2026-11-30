import { View, Text, Pressable, Image, FlatList, Dimensions, LayoutAnimation} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState, useCallback, useEffect, useRef} from "react";
import { supabase } from '../../lib/supabase'
import { images } from '../../lib/images'
import PixelProgress from '../../components/pixelProgress'
import Ionicons from '@expo/vector-icons/Ionicons';
import Bobbing from '../../components/bobbing'
import StreetStrip from '../../components/street'
import { currentHearts, MAX_HEARTS } from '@/lib/hearts';
import HelpButton from '../../components/helpButton';
import Tour from '../../components/tour';
import { scheduleDailyReminder } from '../../lib/reminders';






const moduleStyles = [
  {
    id: 1,
    iconSize: 55,
  },
  {
    id: 2,
    iconSize: 35,
  },
  {
    id: 3,
    iconSize: 60,
  },
  {
    id: 4,
    iconSize: 55,
  },
  {
    id: 5,
    iconSize: 55,
  },
  {
    id: 6,
    iconSize: 55,
  },
];

const level = () => {
  console.log("levels pressed");
}

const inputStyle = {
  shadowColor: '#7F39A6',
  shadowOffset: { width: 1, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
  elevation: 4,
}


export default function Dashboard() {
  const [totalXP, setTotalXP] = useState(0)
  const [modules, setModules] = useState<any[]>([])
  const [completedCounts, setCompletedCounts] = useState<Record<number, number>>({})
  const currentLevel = Math.floor(totalXP / 100) + 1
  const [completed, setCompleted] = useState<string[]>([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [ coins, setCoins] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const statsRef = useRef<React.ComponentRef<typeof View>>(null);
  const continueRef = useRef<React.ComponentRef<typeof View>>(null);
  const modulesRef = useRef<React.ComponentRef<typeof View>>(null);
  const [tourSteps, setTourSteps] = useState<any[] | null>(null);
  const screenRef = useRef<React.ComponentRef<typeof View>>(null);
  const [cardOpen, setCardOpen] = useState(true);

  const toggleCard = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); // animate the next layout change
    setCardOpen(!cardOpen);
  };

  const openLesson = () =>
  router.push({
    pathname: next.lesson.kind === 'grammar' ? '/grammar' : '/lesson',
    params: { moduleId: next.module.id, lessonId: next.lesson.lesson_number },
  } as any)

  const measure = (ref: any) =>
    new Promise<any>((resolve) => {
      if (!ref.current) return resolve(null);
      ref.current.measureInWindow((x: number, y: number, width: number, height: number) =>
        resolve({ x, y, width, height }),
      );
    });

    const startTour = async () => {
    const [stats, cont, mods, screen] = await Promise.all([
      measure(statsRef), measure(continueRef), measure(modulesRef), measure(screenRef),
    ]);

    // The tab bar starts where the dashboard ends, and goes to the bottom of the phone
    const H = Dimensions.get('window').height;
    const tabTop = screen ? screen.y + screen.height : H - 90;
    const menuRect = { x: 0, y: tabTop, width: Dimensions.get('window').width, height: H - tabTop };

    setTourSteps([
      { rect: stats, titleEt: 'Sinu edenemine', titleEn: 'Your progress', text: 'Your level, hearts and kroons. Tap any "?" to learn more.' },
      { rect: cont, titleEt: 'Jätka õppimist', titleEn: 'Continue learning', text: 'Your next lesson is always here. One tap and you are learning.' },
      { rect: mods, titleEt: 'Õppemoodulid', titleEn: 'Learning modules', text: 'All the topics. Finish one module to unlock the next.' },
      { rect: menuRect, titleEt: 'Menüü', titleEn: 'Menu', text: 'Down here: the leaderboard, the shop, your character and Eesti, with news and everyday life in Estonia.' },
    ]);
  };

  const finishTour = async () => {
    setTourSteps(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('profiles').update({ toured: true }).eq('id', user.id);
  };

  useEffect(() => {
    supabase
      .from('modules')
      .select('*, lessons(lesson_number, name, kind)')
      .order('position')
      .then(({ data, error }) => {
        if (error) console.log('modules load failed', error.message);
        if (data) setModules(data);
      })
  }, [])


useEffect(() => { scheduleDailyReminder(12, 0); }, []);


  useFocusEffect(
    useCallback(() => {
      const loadProgress = async () => {
        const { data: rows } = await supabase
        .from('progress')
        .select('module_id, lesson_number')
      

        const done = (rows ?? []).map(r => `${r.module_id}_${r.lesson_number}`)
        const counts: Record<number, number> = {}
        for (const r of rows ?? []) {
          counts[r.module_id] = (counts[r.module_id] ?? 0) + 1
        }
        setCompleted(done)
        setCompletedCounts(counts)
  
   
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('xp, is_admin, coins, hearts, hearts_updated_at, toured')
            .eq('id', user.id)
            .single()


            setTotalXP(profile?.xp ?? 0)
            setIsAdmin(profile?.is_admin ?? false)
            setCoins(profile?.coins ?? 0)
            
            if (profile) {
              if (!profile.toured) setTimeout(startTour, 800);
              setHearts(profile.is_admin ? MAX_HEARTS : currentHearts(profile.hearts, profile.hearts_updated_at).hearts)
            }
        }
      }
      loadProgress()},
      []))
  

let next: any = null
for (const m of modules) {
  const lessons = [...(m.lessons ?? [])].sort((a, b) => a.lesson_number - b.lesson_number)
  const lesson = lessons.find(l => !completed.includes(`${m.id}_${l.lesson_number}`))
  if (lesson) {
    next = { module: m, lesson, total: lessons.length }
    break
  }
}
const isUnlocked = (index: number) => {
  if (isAdmin || index === 0) return true
  const prev = modules[index - 1]
  return (completedCounts[prev.id] ?? 0) >= (prev.lessons?.length ?? 0)
}

  return (
    <SafeAreaView ref={screenRef} collapsable={false} edges={['top']} className="flex-1 bg-[#EAD4F6] items-center px-6">
      <View
    pointerEvents="none"
    style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
  >
    <StreetStrip />
  </View>
    <View className="items-center mt-4">
<Text className="font-pixel text-5xl">Avaleht</Text>
       <Text className="font-inter text-sm text-[#875BA1]">Dashboard</Text>
    </View>
    
    
    <View ref={statsRef} collapsable={false} className="flex-row items-center justify-between w-full mt-2 mb-2">
      <View>
        <Pressable onPress={() => router.push('/stats' as any)} className="flex-row items-center rounded-full bg-[#E2BFF6] border border-[#543666] px-2 py-2" style={{ width: 130, ...inputStyle }}>
    <View className="rounded-full bg-[#F3DEFF] border border-[#543666] overflow-hidden mr-2">
      <Image source={require('../../assets/images/star-removebg-preview.png')} style={{ width: 24, height: 24 }} resizeMode="contain"/>
    </View>
    <Text className="font-pixel text-black text-base">LEVEL: {currentLevel}</Text>
  </Pressable>
  <View className="absolute -top-2 -right-2">
      <HelpButton
        titleEt="Tase"
        titleEn="Levels"
        text="Your level is determined by your total experience points (XP). The more XP you earn, the higher your level will be."/>
    </View>
    </View>
  

   <View>
    <Pressable onPress={level} className="flex-row items-center justify-center rounded-full bg-[#E2BFF6] border border-[#543666] px-2 py-2" style={{ width: 110, ...inputStyle }}>
      {Array.from({ length: MAX_HEARTS }).map((_, i) => (
        <Image key={i}
          source={require('../../assets/images/_-2-removebg-preview.png')}
          style={{ width: 28, height: 28, opacity: i < hearts ? 1 : 0.25 }}
          resizeMode="contain"/>
      ))}
    </Pressable>
    <View className="absolute -top-2 -right-2">
      <HelpButton
        titleEt="Südamed"
        titleEn="Hearts"
        text="Finish a quiz with less than 70% right on the first try and you lose one heart. A new heart comes back every 30 minutes."/>
    </View>
  </View>

    <View>
    <Pressable onPress={level} className="flex-row items-center rounded-full bg-[#E2BFF6] border border-[#543666] px-2 py-2 gap-2" style={{ width: 100, ...inputStyle }}>
      <Image source={require('../../assets/images/moneystack.png')} style={{ width: 28, height: 28 }} resizeMode="contain"/>
      <Text className="font-pixel text-black text-base">{coins}</Text>
    </Pressable>
    <View className="absolute -top-2 -right-2">
      <HelpButton
        titleEt="Kroonid"
        titleEn="Kroons"
        text="You earn kroons by finishing lessons. Spend them in the shop on things for your character."/>
    </View>
  </View>
</View>

{/* Continue card */}
{next ? (
  <View
    ref={continueRef}
    collapsable={false}
    className="w-full bg-[#543666] rounded-3xl p-4 mt-4 flex-row items-center"
    style={inputStyle}
  >
    <View className="flex-1 pr-2">
      {/* Title row: tap to fold or unfold */}
      <View className="flex-row items-center gap-2">
        <Pressable onPress={toggleCard} hitSlop={8} className="flex-row items-center gap-2">
          <Text className="font-pixel text-[#F3DEFF] text-lg">Jätka õppimist</Text>
          <Ionicons name={cardOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#F3DEFF" />
        </Pressable>
        <HelpButton
          titleEt="Jätka õppimist"
          titleEn="Continue learning"
          text="This card always shows your next lesson. Tap 'Jätka' to pick up where you left off. Tap the title to fold the card."/>
      </View>
            <Text className="font-inter text-[#F3DEFF] text-xs opacity-70">Continue learning</Text>

      {cardOpen ? (
        <>
          {/* Open: the full card */}
          <Text className="font-inter text-[#CF8DF5] text-xs mt-1" numberOfLines={1}>
            {next.module.subtitle} · Lesson {next.lesson.lesson_number}/{next.total}
          </Text>
          <Text className="font-inter font-bold text-white text-base mt-1" numberOfLines={1}>
            {next.lesson.name}
          </Text>
          <View className="mt-3">
            <PixelProgress total={next.total} done={completedCounts[next.module.id] ?? 0} />
          </View>
          <Pressable
            onPress={openLesson}
            className="mt-3 self-start flex-row items-center gap-2 bg-[#F3DEFF] rounded-xl px-4 py-2"
          >
            <Text className="font-pixel text-[#543666] text-base">Continue</Text>
            <Ionicons name="play" size={14} color="#543666" />
          </Pressable>
        </>
      ) : (
        /* Folded: one slim line with a quick play button */
        <View className="flex-row items-center justify-between mt-2">
          <Text className="font-inter font-bold text-white text-base flex-1 pr-2" numberOfLines={1}>
            {next.lesson.name}
          </Text>
          <Pressable onPress={openLesson} className="w-9 h-9 rounded-full bg-[#F3DEFF] items-center justify-center">
            <Ionicons name="play" size={14} color="#543666" />
          </Pressable>
        </View>
      )}
    </View>

    {/* The mascot only shows when the card is open */}
    {cardOpen && (
      <Bobbing>
        <Image
          source={require('../../assets/images/flowerlogo.png')}
          style={{ width: 110, height: 110 }}
          resizeMode="contain"
        />
      </Bobbing>
    )}
  </View>
) : (
  <View className="w-full bg-[#543666] rounded-3xl p-4 mt-4" style={inputStyle}>
    <Text className="font-pixel text-[#F3DEFF] text-lg">Kõik tehtud!</Text>
    <Text className="font-inter text-[#CF8DF5] text-sm mt-1">You've finished every lesson.</Text>
  </View>
)}

<View ref={modulesRef} collapsable={false} className='w-full'>
    <Text className="font-pixel text-black text-3xl mt-4 w-full text-left">Õppemoodulid</Text>
    <Text className="font-inter text-sm text-[#875BA1] w-full text-left">Learning modules</Text>
    </View>


    <FlatList 
    contentContainerStyle={{ paddingBottom: 110 }}
    showsVerticalScrollIndicator={false}
    className='w-full'
    data={modules}
    numColumns={2}
    keyExtractor={(item) => item.id.toString()}
    renderItem={({ item, index }) => {
      const unlocked = isUnlocked(index)
      return (
      <Pressable
        onPress={() => router.push({ pathname: '/module', params: { id: item.id, name: item.name } })}disabled={!unlocked}
        className={`bg-[#E2BFF6] border border-[#543666] rounded-3xl m-2 p-4 flex-1 items-center ${unlocked ? '' : 'opacity-50'}`}
        style={inputStyle}
      >
        <View style={{ width: 64, height: 64 }} className="items-center justify-center rounded-full bg-[#F3DEFF] border border-[#543666] overflow-hidden">
          <Image
            source={images[item.icon_key]}
            style={{
              width: moduleStyles.find(s => s.id === item.id)?.iconSize || 44,
              height: moduleStyles.find(s => s.id === item.id)?.iconSize || 44,
            }}
            resizeMode="contain"
          />
        </View>
        <Text className='font-pixel text-black text-base mt-3' numberOfLines={1}>{item.name}</Text>
        <Text className='font-pixel text-[#A35C83] text-xs' numberOfLines={1}>{item.subtitle}</Text>
        <View className="mt-auto pt-3 w-full items-center">
  {unlocked ? (
    <PixelProgress total={item.lessons?.length ?? 0} done={completedCounts[item.id] ?? 0} />
  ) : (
    <Ionicons name="lock-closed" size={22} color="#543666" />
  )}
</View>
      </Pressable>
    )
    }}/>
        {tourSteps && <Tour steps={tourSteps} onDone={finishTour} />}
    </SafeAreaView>
  );
}
