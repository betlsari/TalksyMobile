import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { findWord, plain, studyList } from '../data/lists';
import { highlight, type SpeechFeedback } from '../data/models';
import { Buddy } from '../ui/buddy';
import { Btn, Dot, Gap, Sheet } from '../ui/common';
import { m, S } from '../ui/scale';
import { MarkedSentence, T, Title } from '../ui/text';
import { C } from '../ui/theme';

/** Sonuç ekranından ve geçmişten açılan üç liste. */
export const listNames = ['phrases', 'words', 'study'] as const;
export type ListName = (typeof listNames)[number];

export const listTexts: Record<ListName, { title: string; sub: string }> = {
  phrases: { title: 'Daha doğal söyle', sub: 'Hata değil, sadece kulağa daha doğal.' },
  words: { title: 'Yeni kelimeler', sub: 'Bu konuyu yeniden anlatırken dene.' },
  study: { title: 'Şunlara çalış', sub: 'Bunları bu konuşmana göre seçtim.' },
};

export const listCount = (name: ListName, f: SpeechFeedback) =>
  ({ phrases: f.better_phrases, words: f.vocabulary, study: f.study_topics })[name].length;

export function ListItems({ name, feedback }: { name: ListName; feedback: SpeechFeedback }) {
  if (name === 'phrases') return <Phrases items={feedback.better_phrases} />;
  if (name === 'words') return <Words items={feedback.vocabulary} />;
  return <Study feedback={feedback} />;
}

export function ListSheet({ name, feedback, onClose }: { name: ListName; feedback: SpeechFeedback; onClose: () => void }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <Pressable accessibilityLabel="Kapat" onPress={onClose} style={{ flex: 1 }} />
        <View>
          <Sheet pad={52} bottom={33} style={S({ maxHeight: m.H * 0.82 })}>
            <Title size={28} center>{listTexts[name].title}</Title>
            <Gap h={4} />
            <T size={15} c={C.muted} center>{listTexts[name].sub}</T>
            <Gap h={18} />
            <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={S({ gap: 12 })}>
              <ListItems name={name} feedback={feedback} />
            </ScrollView>
            <Gap h={18} />
            <Btn label="Tamam" kind="ink" onPress={onClose} />
          </Sheet>
          <View pointerEvents="none" style={S({ position: 'absolute', left: 0, right: 0, top: -48, alignItems: 'center' })}>
            <Buddy size={90} mood={name === 'study' ? 'look' : 'smile'} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const Card = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <View style={S({ borderRadius: 24, padding: 18, backgroundColor: bg })}>{children}</View>
);

const Phrases = ({ items }: { items: SpeechFeedback['better_phrases'] }) =>
  items.map((p, i) => (
    <Card key={i} bg={C.skyBg}>
      <T size={14} w={600} c={C.muted}>Sen böyle dedin</T>
      <T size={16}>{p.original}</T>
      <Gap h={12} />
      <T size={14} w={600} c={C.blue}>Daha doğalı</T>
      <Gap h={2} />
      <MarkedSentence size={18} parts={highlight(p.suggestion, p.original)} fg={C.blue} bg={C.white} />
      <Gap h={10} />
      <T size={14}>{p.explanation}</T>
    </Card>
  ));

const Words = ({ items }: { items: SpeechFeedback['vocabulary'] }) =>
  items.map((v, i) => (
    <Card key={i} bg={C.pinkBg}>
      <T size={22} w={700} h={1.25} ls={-0.01}>{v.word}</T>
      <T size={16} c={C.muted}>{v.meaning_tr}</T>
      <Gap h={10} />
      <MarkedSentence size={16} parts={findWord(v.example, v.word)} fg={C.ink} bg={C.white} />
    </Card>
  ));

const Study = ({ feedback }: { feedback: SpeechFeedback }) =>
  studyList(feedback.study_topics, feedback.errors).map(({ title, example }, i) => (
    <Card key={i} bg={C.lilacBg}>
      <T size={18} w={600} h={1.3}>{title}</T>
      {example && (
        <>
          <Gap h={12} />
          <View style={S({ gap: 8, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.white })}>
            <Line icon="cross" c={C.wrong} label="Senin cümlen" text={plain(example.original)} />
            <Line icon="check" c={C.right} label="Doğrusu" text={plain(example.correction)} />
          </View>
        </>
      )}
    </Card>
  ));

const Line = ({ icon, c, label, text }: { icon: 'cross' | 'check'; c: string; label: string; text: string }) => (
  <View accessible accessibilityLabel={`${label}: ${text}`} style={S({ flexDirection: 'row', gap: 10 })}>
    <Dot name={icon} c={c} size={14} />
    <T size={15} style={{ flex: 1 }}>{text}</T>
  </View>
);
