import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, FlatList, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';

interface Conversation {
  id: string;
  name: string;
  initial: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  time: string;
}

const CONVERSATIONS: Conversation[] = [
  { id: '1', name: 'Alex M.', initial: 'A', lastMessage: 'See you at Iron Temple tomorrow?', time: '2m', unread: 2, online: true },
  { id: '2', name: 'Sarah K.', initial: 'S', lastMessage: 'Great workout today!', time: '1h', unread: 1, online: true },
  { id: '3', name: 'Mike R.', initial: 'M', lastMessage: 'Can you spot me on bench?', time: '3h', unread: 0, online: false },
  { id: '4', name: 'Jordan T.', initial: 'J', lastMessage: 'Shared a new PR with you', time: '1d', unread: 0, online: false },
  { id: '5', name: 'Coach Dave', initial: 'D', lastMessage: 'Your new plan is ready!', time: '2d', unread: 0, online: true },
];

const SAMPLE_MESSAGES: Message[] = [
  { id: '1', text: 'Hey! Ready for leg day tomorrow?', fromMe: false, time: '10:30 AM' },
  { id: '2', text: 'Absolutely! What time are you heading in?', fromMe: true, time: '10:32 AM' },
  { id: '3', text: 'Thinking around 7am. The gym is usually quiet then.', fromMe: false, time: '10:33 AM' },
  { id: '4', text: 'Perfect, I\'ll be there. Want to try the new squat rack?', fromMe: true, time: '10:35 AM' },
  { id: '5', text: 'See you at Iron Temple tomorrow?', fromMe: false, time: '10:36 AM' },
];

export default function MessagesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const selectedConvo = CONVERSATIONS.find(c => c.id === selectedChat);

  const handleSend = () => {
    if (!messageText.trim()) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      text: messageText.trim(),
      fromMe: true,
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setMessageText('');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  if (selectedChat && selectedConvo) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.chatHeader, { paddingTop: topPad, borderBottomColor: theme.borderLight }]}>
          <Pressable onPress={() => setSelectedChat(null)} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <View style={styles.chatHeaderInfo}>
            <View style={[styles.chatAvatar, { backgroundColor: theme.tintDim }]}>
              <Text style={[styles.chatAvatarText, { color: theme.tint }]}>{selectedConvo.initial}</Text>
            </View>
            <View>
              <Text style={[styles.chatHeaderName, { color: theme.text }]}>{selectedConvo.name}</Text>
              <Text style={[styles.chatHeaderStatus, { color: selectedConvo.online ? theme.success : theme.textTertiary }]}>
                {selectedConvo.online ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
          <Pressable hitSlop={8}>
            <Ionicons name="ellipsis-horizontal" size={22} color={theme.textSecondary} />
          </Pressable>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={[
              styles.messageBubble,
              item.fromMe
                ? [styles.myMessage, { backgroundColor: theme.tint }]
                : [styles.theirMessage, { backgroundColor: theme.surfaceElevated }],
            ]}>
              <Text style={[
                styles.messageText,
                { color: item.fromMe ? '#000' : theme.text }
              ]}>{item.text}</Text>
              <Text style={[
                styles.messageTime,
                { color: item.fromMe ? 'rgba(0,0,0,0.5)' : theme.textTertiary }
              ]}>{item.time}</Text>
            </View>
          )}
        />

        <View style={[styles.inputBar, { backgroundColor: theme.surface, borderTopColor: theme.borderLight, paddingBottom: bottomPad + 8 }]}>
          <TextInput
            style={[styles.messageInput, { backgroundColor: theme.surfaceHighlight, color: theme.text }]}
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Message..."
            placeholderTextColor={theme.textTertiary}
            multiline
          />
          <Pressable
            onPress={handleSend}
            style={[styles.sendBtn, { backgroundColor: messageText.trim() ? theme.tint : theme.surfaceHighlight }]}
          >
            <Ionicons name="send" size={18} color={messageText.trim() ? '#000' : theme.textTertiary} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Messages</Text>
        <Pressable hitSlop={8}>
          <Ionicons name="create-outline" size={22} color={theme.tint} />
        </Pressable>
      </View>

      <View style={[styles.searchBar, { marginHorizontal: 16 }]}>
        <View style={[styles.searchInput, { backgroundColor: theme.surfaceHighlight }]}>
          <Ionicons name="search" size={16} color={theme.textTertiary} />
          <Text style={[styles.searchPlaceholder, { color: theme.textTertiary }]}>Search messages</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.convoList}>
        {CONVERSATIONS.map((convo, i) => (
          <Pressable
            key={convo.id}
            onPress={() => { setSelectedChat(convo.id); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
            style={({ pressed }) => [
              styles.convoRow,
              pressed && { opacity: 0.6 },
              i < CONVERSATIONS.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight },
            ]}
          >
            <View style={styles.convoAvatarWrap}>
              <View style={[styles.convoAvatar, { backgroundColor: theme.tintDim }]}>
                <Text style={[styles.convoInitial, { color: theme.tint }]}>{convo.initial}</Text>
              </View>
              {convo.online && <View style={[styles.onlineDot, { backgroundColor: theme.success }]} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.convoNameRow}>
                <Text style={[styles.convoName, { color: theme.text }]}>{convo.name}</Text>
                <Text style={[styles.convoTime, { color: theme.textTertiary }]}>{convo.time}</Text>
              </View>
              <Text style={[styles.convoMessage, { color: convo.unread > 0 ? theme.text : theme.textSecondary }]} numberOfLines={1}>
                {convo.lastMessage}
              </Text>
            </View>
            {convo.unread > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: theme.tint }]}>
                <Text style={styles.unreadText}>{convo.unread}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 12,
  },
  headerTitle: { fontSize: 17, fontFamily: 'Outfit_600SemiBold' },
  searchBar: { marginBottom: 8 },
  searchInput: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
  },
  searchPlaceholder: { fontSize: 14, fontFamily: 'Outfit_400Regular' },
  convoList: { paddingHorizontal: 16 },
  convoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12 },
  convoAvatarWrap: { position: 'relative' },
  convoAvatar: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  convoInitial: { fontSize: 20, fontFamily: 'Outfit_700Bold' },
  onlineDot: { position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#0A0A0C' },
  convoNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  convoName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  convoTime: { fontSize: 12, fontFamily: 'Outfit_400Regular' },
  convoMessage: { fontSize: 13, fontFamily: 'Outfit_400Regular', marginTop: 2 },
  unreadBadge: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  unreadText: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: '#000' },
  chatHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5,
  },
  chatHeaderInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chatAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  chatAvatarText: { fontSize: 15, fontFamily: 'Outfit_700Bold' },
  chatHeaderName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  chatHeaderStatus: { fontSize: 11, fontFamily: 'Outfit_400Regular' },
  messagesList: { padding: 16, gap: 8 },
  messageBubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  myMessage: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  theirMessage: { alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  messageText: { fontSize: 15, fontFamily: 'Outfit_400Regular', lineHeight: 20 },
  messageTime: { fontSize: 10, fontFamily: 'Outfit_400Regular', marginTop: 4, alignSelf: 'flex-end' },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16,
    paddingTop: 10, borderTopWidth: 0.5, gap: 8,
  },
  messageInput: {
    flex: 1, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    fontSize: 15, fontFamily: 'Outfit_400Regular', maxHeight: 100,
  },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
