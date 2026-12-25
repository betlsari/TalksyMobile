import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Btn, Gap, LinkBtn, Sheet } from './common';
import { T, Title } from './text';
import { C } from './theme';

/** Ekranı karartıp alttan açılan sayfa. */
export function BottomSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <Pressable accessibilityLabel="Kapat" onPress={onClose} style={{ flex: 1 }} />
        <Sheet>{children}</Sheet>
      </View>
    </Modal>
  );
}

/** button yoksa yapılacak bir şey yoktur, yalnızca kapatılır. */
export type Notice = { title: string; text: string; button?: string };

export function NoticeSheet({ title, text, button, onPress, onClose }: Notice & { onPress?: () => void; onClose: () => void }) {
  return (
    <BottomSheet onClose={onClose}>
      <Title size={24}>{title}</Title>
      <Gap h={8} />
      <T size={16} c={C.muted}>{text}</T>
      <Gap h={22} />
      {button ? (
        <>
          <Btn label={button} onPress={onPress} />
          <Gap h={8} />
          <LinkBtn label="Vazgeç" c={C.muted} onPress={onClose} />
        </>
      ) : (
        <Btn label="Tamam" onPress={onClose} />
      )}
    </BottomSheet>
  );
}
