import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Zap, CheckCircle2, Radar } from 'lucide-react-native';
import { useReportStore } from '../store/reportStore';
import { ReportCard } from '../components/ReportCard';

type ReportFilter = 'all' | 'active' | 'resolved';

export const ReportsListScreen = ({ navigation }: any) => {
  const { reports, loading, error, usingFallbackData, fetchReports } = useReportStore();
  const [filter, setFilter] = useState<ReportFilter>('all');
  const heroEntrance = useRef(new Animated.Value(0)).current;
  const livePulse = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    fetchReports();

    Animated.timing(heroEntrance, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(livePulse, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(livePulse, {
          toValue: 0.92,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    const intervalId = setInterval(() => {
      fetchReports({ silent: true });
    }, 12000);

    return () => clearInterval(intervalId);
  }, [fetchReports, heroEntrance, livePulse]);

  const filteredReports = useMemo(() => {
    if (filter === 'active') {
      return reports.filter((report) => report.status !== 'resolved');
    }

    if (filter === 'resolved') {
      return reports.filter((report) => report.status === 'resolved');
    }

    return reports;
  }, [filter, reports]);

  const activeCount = reports.filter((report) => report.status !== 'resolved').length;
  const resolvedCount = reports.filter((report) => report.status === 'resolved').length;
  const inProgressCount = reports.filter((report) => report.status === 'in_progress').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={filteredReports}
        keyExtractor={(item, index) => item.id || `report-${index}`}
        renderItem={({ item }) => (
          <ReportCard
            report={item}
            onPress={() => navigation.navigate('ReportDetails', { reportId: item.id })}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => fetchReports()} />}
        ListHeaderComponent={
          <>
            <Animated.View
              style={[
                styles.hero,
                {
                  opacity: heroEntrance,
                  transform: [
                    {
                      translateY: heroEntrance.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.liveRow}>
                <Animated.View style={[styles.liveDot, { transform: [{ scale: livePulse }] }]} />
                <Text style={styles.eyebrow}>PulseFix Live</Text>
              </View>
              <Text style={styles.title}>Utility issues, tracked like a modern delivery app.</Text>
              <Text style={styles.subtitle}>
                See live status, keep reports moving, and stay updated without phone calls.
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Zap size={16} color="#2563EB" />
                  <Text style={styles.statValue}>{activeCount}</Text>
                  <Text style={styles.statLabel}>Active</Text>
                </View>
                <View style={styles.statCard}>
                  <Radar size={16} color="#0F766E" />
                  <Text style={styles.statValue}>{inProgressCount}</Text>
                  <Text style={styles.statLabel}>In Progress</Text>
                </View>
                <View style={styles.statCard}>
                  <CheckCircle2 size={16} color="#059669" />
                  <Text style={styles.statValue}>{resolvedCount}</Text>
                  <Text style={styles.statLabel}>Resolved</Text>
                </View>
              </View>
            </Animated.View>

            <View style={styles.filterRow}>
              {(['all', 'active', 'resolved'] as ReportFilter[]).map((item) => {
                const isActive = item === filter;

                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.filterChip, isActive && styles.filterChipActive]}
                    onPress={() => setFilter(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                      {item === 'all' ? 'All Reports' : item === 'active' ? 'Active' : 'Resolved'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {usingFallbackData && (
              <View style={styles.infoBanner}>
                <Text style={styles.infoBannerText}>
                  Demo mode is active. Status changes still work locally even if the backend is offline.
                </Text>
              </View>
            )}

            {!!error && !usingFallbackData && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Reports</Text>
              <Text style={styles.sectionCaption}>Pull down to refresh live updates</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.loadingText}>Fetching your latest reports...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No reports in this view</Text>
              <Text style={styles.emptyText}>
                Switch filters or create a new issue report to get started.
              </Text>
            </View>
          )
        }
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('ReportIssue')}>
        <Plus color="#FFF" size={28} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  hero: {
    marginTop: 8,
    marginBottom: 20,
    padding: 22,
    borderRadius: 28,
    backgroundColor: '#0F172A',
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#38BDF8',
    marginRight: 8,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#7DD3FC',
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#CBD5E1',
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  statValue: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#DBEAFE',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
  },
  filterChipTextActive: {
    color: '#1D4ED8',
  },
  infoBanner: {
    marginBottom: 14,
    backgroundColor: '#EFF6FF',
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  infoBannerText: {
    color: '#1D4ED8',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  errorBanner: {
    marginBottom: 14,
    backgroundColor: '#FEF2F2',
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionCaption: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  center: {
    paddingVertical: 64,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 72,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#2563EB',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 20px 36px rgba(37, 99, 235, 0.28)' }
      : {
          shadowColor: '#2563EB',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.28,
          shadowRadius: 18,
        }),
    elevation: 8,
  },
});
