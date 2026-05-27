import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

function SettingRow({
  title,
  subtitle,
  right,
  onPress,
  destructive = false,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, destructive && styles.destructive]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View>{right}</View> : onPress ? <Text style={styles.chevron}>›</Text> : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const [darkMode, setDarkMode] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [chatNotifications, setChatNotifications] = useState(true);
  const [listingAlerts, setListingAlerts] = useState(true);

  const confirmLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => router.replace('/login') },
    ]);
  };

  const confirmDelete = () => {
    Alert.alert('Delete account', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <SettingRow
            title="Dark mode"
            subtitle="Use a dark theme across the app"
            right={<Switch value={darkMode} onValueChange={setDarkMode} />}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <SettingRow
            title="Push notifications"
            subtitle="General app alerts"
            right={<Switch value={pushNotifications} onValueChange={setPushNotifications} />}
          />
          <SettingRow
            title="New messages"
            subtitle="Instant alerts for chat messages"
            right={<Switch value={chatNotifications} onValueChange={setChatNotifications} />}
          />
          <SettingRow
            title="Saved flat alerts"
            subtitle="Price drops and availability updates"
            right={<Switch value={listingAlerts} onValueChange={setListingAlerts} />}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <SettingRow title="Blocked users" subtitle="Manage blocked members" onPress={() => {}} />
          <SettingRow title="Profile visibility" subtitle="Control who can view your profile" onPress={() => {}} />
          <SettingRow title="Data permissions" subtitle="Manage data sharing preferences" onPress={() => {}} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <SettingRow title="Edit profile" subtitle="Update your personal details" onPress={() => router.push('/edit-profile')} />
          <SettingRow title="Change password" subtitle="Update your account password" onPress={() => {}} />
          <SettingRow title="Logout" onPress={confirmLogout} />
          <SettingRow title="Delete account" destructive onPress={confirmDelete} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28, gap: 16 },
  title: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  sectionTitle: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 6,
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  row: {
    minHeight: 62,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowText: { flex: 1 },
  rowTitle: { color: '#111827', fontSize: 15, fontWeight: '600' },
  rowSubtitle: { marginTop: 2, color: '#64748B', fontSize: 12 },
  chevron: { color: '#94A3B8', fontSize: 18, fontWeight: '700' },
  destructive: { color: '#DC2626' },
});
