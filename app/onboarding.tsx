import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import Character from '../components/character';
import Ionicons from '@expo/vector-icons/Ionicons';

// The three questions. "key" is the profile column the answer is saved to.
const STEPS = [
  {
    key: 'learning_reason',
    title: 'Miks sa eesti keelt õpid?',
    sub: 'Why are you learning Estonian?',
    options: [
      { value: 'work',   et: 'Töö',             en: 'Work' },
      { value: 'study',  et: 'Õpingud',         en: 'Studies' },
      { value: 'family', et: 'Pere ja sõbrad',  en: 'Family & friends' },
      { value: 'living', et: 'Tahan elada Eestis',     en: 'I want to live in Estonia' },
      { value: 'fun',    et: 'Huvi pärast',     en: 'Just for fun' },
    ],
  },
  {
    key: 'level',
    title: 'Kui hästi sa eesti keelt oskad?',
    sub: 'How well do you know Estonian?',
    options: [
      { value: 'none',   et: 'Üldse mitte',  en: 'Not at all' },
      { value: 'basics', et: 'Natuke',       en: 'A little' },
      { value: 'some',   et: 'Saan hakkama', en: 'I get by' },
      { value: 'speaking level',   et: 'Oskan suhelda', en: 'I can speak normally' },
    ],
  },
  {
    key: 'daily_goal',
    title: 'Mis on sinu päevane eesmärk?',
    sub: "What's your daily goal?",
    options: [
      { value: 5,  et: '5 minutit',  en: 'Casual' },
      { value: 10, et: '10 minutit', en: 'Regular' },
      { value: 15, et: '15 minutit', en: 'Serious' },
      { value: 20, et: '20 minutit', en: 'Intense' },
    ],
  },
];

const PICK = 1;
const FIRST_Q = 2;
const FEATURES_STEP = FIRST_Q + STEPS.length;

const FEATURES = [
  { icon: 'book',  et: 'Õppetunnid', en: 'Short lessons with audio, quizzes and flashcards' },
  { icon: 'text',  et: 'Käänded',    en: 'Practise Estonian cases in real sentences' },
  { img: require('../assets/images/_-2-removebg-preview.png'), et: 'Südamed', en: 'A wrong answer costs a heart. They refill over time' },
  { img: require('../assets/images/moneystack.png'),           et: 'Kroonid', en: 'Earn kroons in lessons, spend them in the shop' },
  { img: require('../assets/images/room/eesti.png'),           et: 'Eesti',   en: 'News, facts and everyday life in Estonia' },
  { img: require('../assets/images/star-removebg-preview.png'), et: 'Edetabel', en: 'Collect XP and climb the leaderboard' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);               // 0 = welcome, 1–3 = questions
  const [answers, setAnswers] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Save all answers to the profile, then go to the dashboard
  const finish = async (all: any) => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({ ...all, onboarded: true })
        .eq('id', user.id);
      if (error) console.log('onboarding save failed', error.message);
    }
    router.replace('/(tabs)/dashboard' as any);
  };

  const choose = (key: string, value: any) => {
    const all = { ...answers, [key]: value };
    setAnswers(all);
    setStep(step + 1); 
  };

  // Welcome screen
  if (step === 0) {
    return (
      <SafeAreaView className="flex-1 bg-[#EAD4F6] items-center justify-center px-6">
        <Image source={require('../assets/images/wavinglogo.png')} style={{ width: 220, height: 220 }} resizeMode="contain" />
        <Text className="font-pixel text-4xl text-[#543666] mt-4">Tere tulemast!</Text>
        <Text className="font-inter text-base text-[#875BA1] mt-1">Welcome to Engest</Text>
        <Text className="font-inter font-bold text-xl text-[#543666] text-center mt-6">
          Mina olen Kratt!
        </Text>
        <Text className="font-inter text-base text-[#543666] text-center mt-2 leading-6">
          In Estonian legends, a kratt is a helper made of sticks, straw and old household things, brought to life to work for its owner. A kratt always needs a job, or it gets into trouble.
        </Text>
        <Text className="font-inter text-base text-[#875BA1] text-center mt-2 leading-6">
          My job now? Helping you learn Estonian. Let's get started!
        </Text>
        <Pressable onPress={() => setStep(PICK)} className="h-14 mt-10 px-10 rounded-2xl items-center justify-center bg-[#543666]">
          <Text className="font-inter font-semibold text-lg text-white">Alustame</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

    // Pick a character
  if (step === PICK) {
    const pick = (body: string) => {
      setAnswers({ ...answers, body });
      setStep(FIRST_Q);
    };
    return (
      <SafeAreaView className="flex-1 bg-[#EAD4F6] px-6 items-center">
        <Text className="font-inter font-bold text-2xl text-[#543666] text-center mt-10">Vali oma tegelane</Text>
        <Text className="font-inter text-base text-[#875BA1] text-center mt-1">Choose your character</Text>
        <View className="flex-row gap-4 mt-8">
          {[
            { body: 'body', et: 'Tüdruk', en: 'Girl' },
            { body: 'body_boy', et: 'Poiss', en: 'Boy' },
          ].map((c) => (
            <Pressable
              key={c.body}
              onPress={() => pick(c.body)}
              className="flex-1 items-center rounded-2xl border-2 border-[#8934ba] bg-[#e4c6f5] py-4"
            >
              <Character body={c.body} height={220} />
              <Text className="font-inter font-bold text-lg text-[#543666] mt-2">{c.et}</Text>
              <Text className="font-inter text-sm text-[#875BA1]">{c.en}</Text>
            </Pressable>
          ))}
        </View>
        <Text className="font-inter text-sm text-[#875BA1] text-center mt-6">
          You can dress them up later in the shop.
        </Text>
      </SafeAreaView>
    );
  }

  // What you can do in the app, then save everything
  if (step === FEATURES_STEP) {
    return (
      <SafeAreaView className="flex-1 bg-[#EAD4F6] px-6">
        <Image source={require('../assets/images/wavinglogo.png')} style={{ width: 100, height: 100, alignSelf: 'center', marginTop: 16 }} resizeMode="contain" />
        <Text className="font-inter font-bold text-2xl text-[#543666] text-center mt-2">Mida siin teha saab?</Text>
        <Text className="font-inter text-base text-[#875BA1] text-center mt-1 mb-4">What you can do in Engest</Text>
        <View className="gap-2">
                    {FEATURES.map((f) => (
            <View key={f.et} className="flex-row items-center gap-3 rounded-2xl bg-[#FBF5FF] px-4 py-3">
              <View className="w-10 h-10 items-center justify-center">
                {'img' in f && f.img ? (
                  <Image source={f.img} style={{ width: 32, height: 32 }} resizeMode="contain" />
                ) : (
                  <Ionicons name={(f as any).icon} size={26} color="#543666" />
                )}
              </View>
              <View className="flex-1">
                <Text className="font-inter font-bold text-base text-[#543666]">{f.et}</Text>
                <Text className="font-inter text-sm text-[#875BA1]">{f.en}</Text>
              </View>
            </View>
          ))}
        </View>
        <Pressable onPress={() => finish(answers)} disabled={saving} className="h-14 mt-6 rounded-2xl items-center justify-center bg-[#543666]">
          <Text className="font-inter font-semibold text-lg text-white">Lähme!</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // Question screens
  const q = STEPS[step - FIRST_Q];
  return (
    <SafeAreaView className="flex-1 bg-[#EAD4F6] px-6">

      <View className="flex-row justify-center gap-2 mt-4">
        {STEPS.map((_, i) => (
          <View key={i} className={`h-2 w-8 rounded-full ${i <= step - FIRST_Q ? 'bg-[#7F39A6]' : 'bg-[#E2BFF6]'}`} />
        ))}
      </View>

      <Image source={require('../assets/images/wavinglogo.png')} style={{ width: 120, height: 120, alignSelf: 'center', marginTop: 24 }} resizeMode="contain" />
      <Text className="font-inter font-bold text-2xl text-[#543666] text-center mt-4">{q.title}</Text>
      <Text className="font-inter text-base text-[#875BA1] text-center mt-1 mb-6">{q.sub}</Text>

      <View className="gap-3">
        {q.options.map((o) => (
          <Pressable
            key={String(o.value)}
            onPress={() => choose(q.key, o.value)}
            disabled={saving}
            className="rounded-2xl border-2 border-[#8934ba] bg-[#e4c6f5] px-5 py-3"
          >
            <Text className="font-inter font-bold text-lg text-[#543666]">{o.et}</Text>

            <Text className="font-inter text-sm text-[#875BA1]">{o.en}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}