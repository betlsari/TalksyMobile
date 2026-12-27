import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import app from '../../app.json';
import { AI_SERVICE, PRIVACY_URL, TEST_BUILD } from '../config';
import { useStore } from '../data/store';
import type { Props } from '../nav';
import { Btn, Dot, Gap, Icon, LinkBtn, NavBtn, Page, Screen, Spacer } from '../ui/common';
import { BottomSheet, NoticeSheet, type Notice } from '../ui/notice';
import { S } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C } from '../ui/theme';

const service = AI_SERVICE ?? 'bir yapay zekâ servisi';

const noPolicy: Notice = { title: 'Henüz hazır değil', text: 'Gizlilik politikası sayfası yayınlanmadı. Adresi src/release.json içine yazılacak.' };
const noBrowser: Notice = { title: 'Sayfa açılamadı', text: `Gizlilik politikasını şu adreste okuyabilirsin: ${PRIVACY_URL}` };
/** Politikayı açar; açamazsa gösterilecek uyarıyı döndürür. */
async function openPolicy(): Promise<Notice | null> {
  if (!PRIVACY_URL) return noPolicy;
  return Linking.openURL(PRIVACY_URL).then(() => null, () => noBrowser);
}

/** İlk konuşmadan önce: ne gönderiliyor, kime, neden. Kabul edilmeden hiçbir şey gönderilmez. */
export function ConsentSheet({ onAccept, onClose }: { onAccept: () => void; onClose: () => void }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  if (notice) return <NoticeSheet {...notice} onPress={() => {}} onClose={() => setNotice(null)} />;
  return (
    <BottomSheet onClose={onClose}>
      <Title size={26}>Sesin nereye gidiyor?</Title>
      <Gap h={8} />
      <T size={16} c={C.muted}>Sana geri bildirim verebilmem için konuşmanı telefonunun dışında işlemem gerekiyor.</T>
      <Gap h={18} />
      <View style={S({ gap: 14 })}>
        <Fact title="Ne gönderiliyor?" text="Ses kaydın, yazıya çevrilmiş hâli, konun, seviyen ve konuşma süren." />
        <Fact title="Kime?" text={`Önce uygulamanın sunucusuna, oradan ${AI_SERVICE ? `${service} servisine` : `${service}ne`}.`} />
        <Fact title="Neden?" text="Konuşmanı yazıya çevirmek ve hatalarını bulmak için." />
      </View>
      <Gap h={18} />
      <T size={14} c={C.muted}>Günlük hakkını saymak için rastgele bir uygulama kimliği ve IP adresin de kullanılır. Onayını istediğin zaman Ayarlardan geri alabilirsin.</T>
      <LinkBtn label="Gizlilik politikası" onPress={() => openPolicy().then(setNotice)} />
      <Gap h={8} />
      <Btn label="Kabul ediyorum" onPress={onAccept} />
      <Gap h={8} />
      <LinkBtn label="Şimdi değil" c={C.muted} onPress={onClose} />
    </BottomSheet>
  );
}

const Fact = ({ title, text }: { title: string; text: string }) => (
  <View accessible style={S({ flexDirection: 'row', gap: 12 })}>
    <Dot />
    <View style={{ flex: 1 }}>
      <T size={16} w={600}>{title}</T>
      <T size={15}>{text}</T>
    </View>
  </View>
);

/** Ayarlar */
export function SettingsScreen({ navigation }: Props<'Settings'>) {
  const { level, sessions, consent, setConsent, clearHistory } = useStore();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [asking, setAsking] = useState<'consent' | 'history' | null>(null);
  const close = () => {
    setNotice(null);
    setAsking(null);
  };
  return (
    <Screen>
      <Page top={52}>
        <NavBtn onPress={() => navigation.goBack()} />
        <Gap h={20} />
        <Title size={32}>Ayarlar</Title>
        <Gap h={22} />
        <View style={S({ gap: 12 })}>
          <Row title="Seviyen" sub={level ?? 'Henüz seçmedin'} onPress={() => navigation.navigate('Level')} />
          <Row
            title="Ses gönderme onayı"
            sub={consent ? 'Verdin. Geri almak için dokun.' : 'Vermedin. Konuşmadan önce sorulacak.'}
            onPress={consent ? () => setAsking('consent') : undefined}
          />
          <Row
            title="Geçmişi sil"
            sub={sessions.length ? `${sessions.length} konuşma bu telefonda kayıtlı` : 'Kayıtlı konuşman yok'}
            onPress={sessions.length ? () => setAsking('history') : undefined}
          />
          <Row title="Gizlilik politikası" sub="Verilerin nasıl kullanılıyor?" onPress={() => openPolicy().then(setNotice)} />
          <Row title="Açık kaynak lisansları" sub="Kullandığımız yazılımlar" onPress={() => navigation.navigate('Licenses')} />
        </View>
        <Spacer />
        <T size={14} c={C.muted} center>{`Sürüm ${app.expo.version}${TEST_BUILD ? ' (test sürümü)' : ''}`}</T>
      </Page>
      {notice && <NoticeSheet {...notice} onPress={close} onClose={close} />}
      {asking === 'consent' && (
        <NoticeSheet
          title="Onayını geri alıyor musun?"
          text="Bundan sonra sesin gönderilmez. Yeniden konuşmak istediğinde tekrar sorarım. Geçmişin telefonunda kalır."
          button="Onayı geri al"
          onPress={() => {
            setConsent(false);
            close();
          }}
          onClose={close}
        />
      )}
      {asking === 'history' && (
        <NoticeSheet
          title="Geçmişin silinsin mi?"
          text={`${sessions.length} konuşma, geri bildirimleri, serin ve ilerlemen silinecek. Bu geri alınamaz.`}
          button="Geçmişi sil"
          onPress={() => {
            clearHistory();
            close();
          }}
          onClose={close}
        />
      )}
    </Screen>
  );
}

/** onPress yoksa satır yalnızca bilgi verir. */
function Row({ title, sub, onPress }: { title: string; sub: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={S({ minHeight: 72, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 12, gap: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: C.tint })}
    >
      <View style={{ flex: 1 }}>
        <T size={16} w={600}>{title}</T>
        <T size={14} c={C.muted}>{sub}</T>
      </View>
      {onPress && <Icon name="next" size={20} c={C.muted} />}
    </Pressable>
  );
}
