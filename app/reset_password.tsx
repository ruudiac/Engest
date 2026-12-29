import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { niceAlert } from '../components/niceAlert';

const input = 'rounded-full border border-[#7F39A6] bg-[#E2BFF6] px-4 py-4 mt-4 font-pixel';

export default function ResetPassword() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const verified = useRef(false);

  const sendCode = async () => {
    if (!email.trim()) return niceAlert('Please enter your email');
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);
    if (error) return niceAlert('Could not send the code', error.message);
    setSent(true);
    niceAlert('Check your email', 'If an account exists, we sent you a code.');
  };

  const savePassword = async () => {
    if (!code.trim() || password.length < 6) {
      return niceAlert('Enter the code and a password of at least 6 characters');
    }
    setLoading(true);
    // the code works only once, so don't check it again if saving fails
    if (!verified.current) {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(), token: code.trim(), type: 'recovery',
      });
      if (error) {
        setLoading(false);
        return niceAlert('Wrong or expired code', error.message);
      }
      verified.current = true;
    }
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return niceAlert('Could not save the password', error.message);
    niceAlert('Password changed');
    router.replace('/' as any);
  };

  const goBack = async () => {
    if (verified.current) await supabase.auth.signOut();
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 justify-center bg-[#EAD4F6] px-8">
      <Text className="font-pixel text-3xl text-center">Reset password</Text>
      <TextInput className={input} placeholder="Email" value={email} onChangeText={setEmail}
        editable={!sent} autoCapitalize="none" keyboardType="email-address" />
      {sent && (
        <>
          <TextInput className={input} placeholder="Code from email" value={code}
            onChangeText={setCode} keyboardType="number-pad" />
          <TextInput className={input} placeholder="New password" value={password}
            onChangeText={setPassword} secureTextEntry />
        </>
      )}
      <Pressable disabled={loading} onPress={sent ? savePassword : sendCode}
        className="rounded-full bg-[#CF8DF5] border border-[#543666] py-4 mt-6">
        <Text className="text-center font-pixel">
          {loading ? 'Wait...' : sent ? 'Save new password' : 'Send code'}
        </Text>
      </Pressable>
      <Pressable onPress={goBack} className="mt-4">
        <Text className="text-center font-pixel text-[#675F5F]">Back</Text>
      </Pressable>
    </SafeAreaView>
  );
}