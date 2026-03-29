import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { Power, Clock3, ChevronRight, Building2 } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';

export type ReportStatus = 'pending' | 'in_progress' | 'resolved';

interface ReportCardProps {
  report: {
    id: string;
    title: string;
    status: ReportStatus;
    createdAt: Date | string;
    type: string;
    scope: string;
  };
  onPress: () => void;
}

const statusTheme = {
  pending: { color: '#F59E0B', bg: '#FFF7ED', label: 'Pending' },
  in_progress: { color: '#2563EB', bg: '#EFF6FF', label: 'In Progress' },
  resolved: { color: '#059669', bg: '#ECFDF5', label: 'Resolved' },
};

export const ReportCard: React.FC<ReportCardProps> = ({ report, onPress }) => {
  const theme = statusTheme[report.status];
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, report.id, report.status]);

  let timeAgo = 'Just now';
  const timestamp = new Date(report.createdAt).getTime();

  try {
    if (Number.isFinite(timestamp)) {
      timeAgo = formatDistanceToNow(timestamp, { addSuffix: true });
    }
  } catch {
    timeAgo = 'Recently';
  }

  return (
    <Animated.View
      style={[
        styles.animatedWrapper,
        {
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
            {
              scale: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [0.98, 1],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
        <View style={styles.topGlow} />
        <View style={styles.header}>
          <View style={styles.titleCluster}>
            <View style={[styles.iconContainer, { backgroundColor: theme.bg }]}>
              <Power size={20} color={theme.color} />
            </View>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{report.title}</Text>
              <Text style={styles.ticketId}>Ticket #{report.id}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: theme.bg }]}>
            <Text style={[styles.statusText, { color: theme.color }]}>{theme.label}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            <Clock3 size={14} color="#64748B" />
            <Text style={styles.metaText}>{timeAgo}</Text>
          </View>
          <View style={styles.metaPill}>
            <Building2 size={14} color="#64748B" />
            <Text style={styles.metaText}>
              {report.scope.charAt(0).toUpperCase() + report.scope.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.trackHint}>Tap to view live progress</Text>
          <View style={styles.trackButton}>
            <Text style={styles.trackButtonText}>Track Process</Text>
            <ChevronRight size={16} color="#2563EB" />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  animatedWrapper: {
    marginBottom: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 18px 34px rgba(15, 23, 42, 0.08)' }
      : {
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
        }),
    elevation: 4,
  },
  topGlow: {
    position: 'absolute',
    top: -30,
    right: -10,
    width: 120,
    height: 80,
    borderRadius: 999,
    backgroundColor: '#E0ECFF',
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  titleBlock: {
    flexShrink: 1,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  ticketId: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '700',
    marginLeft: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    paddingTop: 14,
  },
  trackHint: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2563EB',
    marginRight: 4,
  },
});
